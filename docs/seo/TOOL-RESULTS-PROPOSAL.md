# Proposition d'architecture : table `tool_results`

Statut : **proposition, aucune migration** (principe validé par le fondateur le 02/12/2026, mise en œuvre à autoriser).
Alignée sur le jalon M5 de l'app (`dalili-app/docs/VISION.md` §G « Continuité site → app », `docs/SUPABASE.md` point 6, audit S13).

## 1. Pourquoi

Depuis DATA-003 (sprint 8), `waitlist` garde la première origine et cumule l'historique dans `metadata` (jsonb). C'est une solution d'attente, avec trois limites :
- un seul résultat par outil et par inscrit (`metadata.tools[outil]`), le dernier, écrase le précédent ;
- `metadata` grossit sans schéma ni contrôle de taille ;
- l'app ne peut pas lire cet historique proprement (ni RLS fine, ni fonction dédiée).

## 2. Cas d'usage

| # | Cas d'usage | Qui lit | Données nécessaires |
|---|---|---|---|
| 1 | Continuité site → app : après le code OTP, pré-remplir l'onboarding **avec confirmation** (« Paris, ≈ 900 €/mois, rentrée sept. 2027 : c'est toujours bon ? ») | App, via la fonction `claim_site_history()` | derniers paramètres par outil |
| 2 | Attribution : quel outil précède une inscription, combien d'usages avant de s'inscrire | Fondateur (agrégats) | outil, date, page, page d'entrée |
| 3 | Pilotage produit : pays, rentrées et villes les plus demandés | Fondateur (agrégats) | paramètres, sans identité |
| 4 | Brief mentor (plus tard, avec accord de l'étudiant) | Route serveur du brief | derniers paramètres |

Hors champ : la mesure d'audience (GA4 s'en charge, sans donnée personnelle) et les utilisateurs qui reçoivent un PDF **sans** cocher la liste d'attente (aucune ligne, aucune donnée conservée).

## 3. Principes de confidentialité

- **Aucun email ni texte libre** dans `tool_results` : le lien se fait par `waitlist_id` ; l'email reste uniquement dans `waitlist`.
- **Paramètres, pas résultats** : on stocke les choix de l'utilisateur (pays, rentrée, ville, logement, niveau), pas le planning ni le budget détaillé, que l'on peut recalculer avec `data_version`. Seul le budget total est gardé, arrondi à 50 €, pour la phrase de confirmation de l'app.
- **Liste blanche par outil**, validée côté serveur. Toute clé inconnue est rejetée, et la taille est bornée (moins de 2 Ko).
- **Écriture uniquement après consentement** (case liste d'attente cochée, ou formulaire d'inscription).
- **Lecture par l'app** seulement pour l'email **vérifié** de l'utilisateur connecté.
- Mise à jour de la politique de confidentialité avant l'activation : réutilisation dans l'app, durée de conservation, droit d'effacement.

## 4. Schéma SQL (projet de migration, circuit de l'app)

```sql
create table public.tool_results (
  id            uuid primary key default gen_random_uuid(),
  waitlist_id   uuid not null references public.waitlist(id) on delete cascade,
  tool          text not null check (tool in ('calendrier', 'simulateur', 'comparateur')),
  inputs        jsonb not null check (jsonb_typeof(inputs) = 'object' and pg_column_size(inputs) < 2048),
  inputs_hash   text not null,             -- sha256 des paramètres normalisés (clés triées)
  data_version  text not null,             -- ex. 'campus-france-2027@2026-11-30', 'cities@2026-10'
  page          text check (page    ~ '^/[a-z0-9/-]{0,150}$'),
  landing       text check (landing ~ '^/[a-z0-9/-]{0,150}$'),
  uses          integer not null default 1 check (uses > 0),
  first_seen_at timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  unique (waitlist_id, tool, inputs_hash)  -- déduplication
);

create index tool_results_waitlist_recent on public.tool_results (waitlist_id, last_seen_at desc);
create index tool_results_last_seen on public.tool_results (last_seen_at);  -- purge

alter table public.tool_results enable row level security;
-- Aucune politique pour anon / authenticated : écriture et lecture directes réservées au rôle service (API du site).
revoke all on public.tool_results from anon, authenticated;
```

**Déduplication, atomique et sans condition de course** : la route du site fait un `insert … on conflict (waitlist_id, tool, inputs_hash) do update set uses = tool_results.uses + 1, last_seen_at = now()`. Un même calendrier demandé deux fois donne donc une ligne avec `uses = 2`, et non deux lignes.

**Lecture par l'app** (fonction appelée après l'OTP) :

```sql
create or replace function public.claim_site_history()
returns table (tool text, inputs jsonb, data_version text, last_seen_at timestamptz)
language sql stable security definer set search_path = public as $$
  select distinct on (t.tool) t.tool, t.inputs, t.data_version, t.last_seen_at
  from public.tool_results t
  join public.waitlist w on w.id = t.waitlist_id
  join auth.users u on lower(u.email) = lower(w.email)
  where u.id = auth.uid() and u.email_confirmed_at is not null
  order by t.tool, t.last_seen_at desc;
$$;
revoke all on function public.claim_site_history() from public, anon;
grant execute on function public.claim_site_history() to authenticated;
```

## 5. Conservation

- **24 mois après `last_seen_at`**, puis suppression automatique : une fonction `purge_tool_results()` appelée par la route cron existante du site (même modèle que `/api/cron/attachments`). Pas de nouvelle dépense.
- Suppression immédiate en cascade si l'inscrit est supprimé de `waitlist` (désinscription, demande RGPD).
- Une fois le compte de l'app créé et l'historique confirmé, l'app peut recopier ce qui lui sert dans son propre profil. La ligne du site reste soumise à la même durée.

## 6. Stratégie de migration (additive, réversible)

1. **Migration** écrite dans `dalili-app/supabase/migrations/`, en suivant la règle de la base partagée : `npm run test:migrations`, sauvegarde, puis feu vert du fondateur. Elle ne fait qu'ajouter la table, les index et la fonction ; `waitlist` n'est pas modifiée.
2. **Site, en double écriture pendant une version** : `recordWaitlistSignup` renvoie aussi l'`id` de la ligne `waitlist`, puis `recordToolResult()` fait l'upsert ci-dessus. `metadata.tools` continue d'être écrit, car le contrat de l'API est en ajout seulement.
3. **Reprise de l'historique (facultative, sur autorisation)** : un script en simulation par défaut copie `simulateur_data` et `metadata.tools` vers `tool_results`, avec `data_version = 'legacy'`. Les paramètres sont filtrés par la liste blanche, et un rapport chiffré est produit avant toute écriture.
4. **App (M5)** : appel de `claim_site_history()` après l'OTP, pré-remplissage avec confirmation.
5. **Fin de la double écriture** : on cesse d'écrire `metadata.tools`, sans supprimer la clé, l'admin pouvant encore la lire.
6. **Retour arrière** : supprimer la table et la fonction. Aucune autre table n'en dépend, et le site retombe sur `metadata`.

## 7. Paramètres retenus par outil (liste blanche)

| Outil | Paramètres stockés | Exclus |
|---|---|---|
| calendrier | `pays`, `rentree` | planning généré (recalculable) |
| simulateur | `ville`, `logement`, `niveau`, `pays`, `bourse` (oui/non), `budget_total_arrondi` | détail des postes, CAF estimée, reste à vivre |
| comparateur | `villes` (2-3 slugs) | scores, recommandation (recalculables) |
