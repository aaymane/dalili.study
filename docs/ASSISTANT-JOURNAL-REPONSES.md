# Journal des réponses de l'assistant — proposition d'architecture (07/12/2026)

> **Statut** : proposition. Rien n'est appliqué en base. La migration passera par le circuit de l'app : `supabase/migrations/` du dépôt `dalili-app`, `npm run test:migrations`, sauvegarde, puis feu vert du fondateur.
> **Décision du fondateur (07/12/2026)** : le principe d'une collecte limitée et anonymisée des réponses est validé, pour améliorer le produit.
> Constats vérifiés en lecture seule sur `dalili.web` (région `eu-west-1`, Irlande) le 07/12/2026.

## 1. Ce qui existe aujourd'hui

| Élément | État vérifié | Limite |
|---|---|---|
| `assistant_queries` | Pour chaque message (site et app) : la question masquée (`redact.ts`), la requête de recherche, les passages retrouvés, la similarité, refus oui ou non, langue, pays, étape, modèle, jetons et coût. 235 lignes depuis le 24/07/2026, 168 kB. | **La réponse n'est pas enregistrée.** Aucune durée de conservation : rien n'est purgé. |
| `assistant_feedback` | Retour « Cette réponse est fausse » de l'app : `reason` ∈ {faux, incomplet, pas_clair, autre}, commentaire masqué. | **0 ligne.** Pas de retour positif possible (contrainte `check`), **aucun bouton de retour sur le site**. |
| Accès | RLS active sur les deux tables, sans politique : lecture et écriture par la clé serveur seulement (routes API, admin protégé par jeton). | — |
| `ai_messages` | Historique personnel prévu par l'app (`user_id`, politique « historique personnel »). 0 ligne. | Lié au compte : **à ne pas réutiliser** pour l'amélioration du produit. |
| Politique de confidentialité (`/confidentialite`) | Décrit la liste d'attente, les PDF, GA4 et les partenaires. | **Elle ne parle pas de l'assistant**, alors que les questions sont déjà conservées et envoyées à des sous-traitants (Anthropic, Voyage AI). À corriger, avec ou sans journal des réponses (§5). |

Volume actuel : 79 questions sur les 30 derniers jours, dont 70 réponses générées, pour 0,0045 $ par réponse en moyenne.

## 2. Principes

1. **Aucun lien avec la personne.** Ni `user_id`, ni IP, ni email, ni identifiant d'appareil. Le seul lien est l'identifiant aléatoire `queryId` du message, déjà renvoyé au client pour les retours.
2. **Masquage avant stockage.** `redactPersonalData` s'applique à la réponse comme à la question : une réponse peut reprendre un nom, un numéro de dossier ou un email cité par l'étudiant. On enregistre aussi la longueur, pour repérer les réponses coupées.
3. **Minimisation.** Les métadonnées (guides cités, forme du refus, drapeaux, verdict du correcteur) sont toujours gardées. Le texte de la réponse est gardé pour un échantillon et pour un temps limité.
4. **Un seul point d'écriture.** `answerQuestion` (`lib/assistant/answer.ts`) sert le site et l'app : l'enregistrement s'y fait une fois, pour les deux canaux. Aucun nouvel événement dans le flux NDJSON : le contrat de l'app ne change pas.
5. **Lecture réservée.** Pas de politique RLS pour `anon` ni `authenticated`. Lecture par l'admin seulement (routes `app/api/admin/*`), en agrégats ou par échantillon.

## 3. Schéma proposé

### 3.1 Nouvelle table `assistant_answers` (une ligne par réponse générée ou par refus)

Pourquoi une table séparée plutôt que des colonnes dans `assistant_queries` :
- une durée de conservation propre, plus courte pour le texte ;
- un accès plus strict ;
- aucune modification des colonnes que lit déjà l'admin.

| Colonne | Type | Rôle |
|---|---|---|
| `query_id` | `uuid` PK, FK `assistant_queries(id)` `on delete cascade` | Lien avec la question (déjà masquée). |
| `kind` | `text` : `answer`, `refusal`, `small_talk` | Type d'issue. |
| `refusal_kind` | `text` : `step`, `scope`, `profile`, `vague`, `default` | **Motif du refus** (`lib/assistant/clarify.ts`), null sinon. |
| `small_talk_intent` | `text` : `greeting`, `thanks`, `provenance`, `frustration` | Réponse fixe ; la frustration sert d'indicateur d'insatisfaction. |
| `cited_slugs` | `text[]` | **Guides effectivement cités**, après validation (`extractAndValidateSources`). |
| `cited_chunk_ids` | `uuid[]` | Passages cités, pour vérifier l'adéquation des sources. |
| `model_flags` | `text[]` | `legal`, `stress`, `complex`, `distress`. |
| `answer_chars` | `integer` | Longueur de la réponse. |
| `answer_text` | `text`, null | Réponse **masquée**, seulement si `sampled` ; effacée à `text_expires_at`. |
| `sampled` | `boolean` | Tiré au sort à l'enregistrement (taux réglable). |
| `judge_verdict` | `text` : `correcte`, `partielle`, `incorrecte`, `refus` | Rempli hors ligne par le correcteur (§4), null sinon. |
| `judge_unsupported` | `integer` | Nombre d'affirmations absentes des extraits (hallucinations). |
| `judge_sources_ok` | `boolean` | Sources adaptées. |
| `created_at` | `timestamptz` | — |
| `text_expires_at` | `timestamptz` | `created_at + 90 jours`. |

### 3.2 Retours positifs et négatifs

- `assistant_feedback.reason` : ajouter `utile`, en élargissant la contrainte `check`. C'est un ajout : les 4 valeurs existantes restent valides.
- Site : nouvelle route `POST /api/assistant/feedback`, sans compte, limitée par IP comme l'assistant, avec `channel = 'site'`. Elle s'accompagne de boutons 👍 / 👎 sous chaque réponse du panneau (`AssistantPanel.tsx`).
- App : la route existante accepte `utile` dès la migration. Le bouton 👍 de l'app relève de l'équipe app (dépôt séparé).
- Un retour négatif force la conservation du texte de la réponse : `sampled = true`, si la réponse est encore en base.

### 3.3 Échantillonnage

- Variable `ASSISTANT_ANSWER_SAMPLE_RATE` (0 à 1, **défaut 1** tant que le volume reste sous 1 000 réponses par mois ; 79 aujourd'hui). Au-delà, 0,25.
- Toujours gardés en texte, quel que soit le taux : les refus (texte fixe, aucun risque), les réponses avec un retour négatif, et celles marquées `complex` ou `legal`.

### 3.4 Durées de conservation

| Donnée | Durée proposée | Mise en œuvre |
|---|---|---|
| Texte des réponses (`answer_text`) | 90 jours | Cron quotidien sur le modèle de `app/api/cron/attachments` : `update … set answer_text = null where text_expires_at < now()`. |
| Métadonnées des réponses | 13 mois | Cron : `delete … where created_at < now() - interval '13 months'`. |
| Question masquée (`assistant_queries.question`, `retrieval_query`) | **12 mois** : aujourd'hui, aucune limite | Même cron ; les colonnes chiffrées (similarité, coût, refus) restent pour les statistiques. |
| Retours (`assistant_feedback`) | 13 mois | Même cron. |

Exception à valider : les extractions d'audit anonymisées restent dans `/.seo-private/` (hors Git), sous la même règle des 12 mois.

### 3.5 Coût de fonctionnement

| Poste | Estimation |
|---|---|
| Écriture | Une insertion par message, après la fin du flux : pas d'effet sur le temps de réponse. |
| Stockage | Environ 2 ko par réponse avec texte : 10 000 réponses font 20 Mo. Le plan Free de Supabase offre 500 Mo de base, et la base entière n'en occupe qu'une petite partie. |
| Correcteur (§4, facultatif) | Claude Opus 5.5 : environ 0,03 $ par réponse relue (mesuré le 07/12/2026). 50 réponses par semaine coûtent environ 1,50 $ par semaine. |
| Développement | Une petite route de retour sur le site, une écriture dans `answer.ts`, un cron, une page d'admin, et la migration (circuit de l'app). |

## 4. Mesurer la qualité : erreurs, sources inadaptées, hallucinations

- **Hors production (en place depuis le 07/12/2026)** : `scripts/assistant-benchmark.mjs --judge`.
  - Un correcteur indépendant relit chaque réponse, en ne voyant que la question, les extraits fournis au modèle et la réponse.
  - Il classe la réponse (correcte, partielle, incorrecte, refus) et liste les affirmations absentes des extraits. Il juge aussi si les guides cités sont adaptés.
  - Il tourne sur le jeu de 65 questions et sur les messages réels anonymisés gardés dans `.seo-private/`.
- **Production, après la migration** : chaque semaine, le même correcteur relit l'échantillon de la semaine et remplit `judge_*`. L'admin affiche :
  - le taux de résolution ;
  - les réponses incorrectes, les hallucinations et les sources inadaptées ;
  - les refus par motif ;
  - les retours 👍 / 👎 ;
  - le nombre de frustrations.

## 5. RGPD et politique de confidentialité

- **Base légale** : intérêt légitime (améliorer la fiabilité d'un service gratuit d'information). Données masquées, sans lien avec le compte, conservation courte. L'étudiant est informé et peut s'opposer.
- **Registre des traitements** : ajouter la ligne « Assistant DALILI : journal des questions et réponses ».
- **Sous-traitants** :
  - Anthropic (génération) et Voyage AI (vecteurs de recherche) reçoivent la question : transferts hors UE, avec clauses contractuelles types, à vérifier dans les conditions de chaque fournisseur ;
  - Supabase héberge les données en `eu-west-1` (Irlande).
- **Texte à ajouter dans `/confidentialite`**, une section « Assistant DALILI », à valider par le fondateur. Elle dirait :
  - ce qui est conservé : la question et la réponse, sans les emails, numéros, IBAN ni n° de sécurité sociale, et sans lien avec le compte ;
  - pourquoi : améliorer les réponses et les guides ;
  - combien de temps : 90 jours pour le texte des réponses, 12 mois pour les questions ;
  - qui y accède : l'équipe DALILI seulement ;
  - les sous-traitants et le droit d'opposition, par le contact existant.
- **Dans l'interface** : une ligne sous le champ de saisie, sur le site et dans l'app : « Ne partage pas d'informations personnelles. Tes messages, sans lien avec ton compte, servent à améliorer DALILI. »
- **Droits** : sans lien avec une personne, la demande d'accès ou d'effacement d'un message précis n'est en général pas applicable. Il faut le dire dans la politique.

## 6. Migration proposée (brouillon, NON appliquée)

À reprendre dans `dalili-app/supabase/migrations/<horodatage>_assistant_answers.sql`, puis `npm run test:migrations`, sauvegarde et feu vert.

```sql
-- Journal des réponses de l'assistant : limité, masqué, sans lien avec le compte (docs/ASSISTANT-JOURNAL-REPONSES.md).
create table public.assistant_answers (
  query_id uuid primary key references public.assistant_queries (id) on delete cascade,
  kind text not null check (kind in ('answer', 'refusal', 'small_talk')),
  refusal_kind text check (refusal_kind in ('step', 'scope', 'profile', 'vague', 'default')),
  small_talk_intent text check (small_talk_intent in ('greeting', 'thanks', 'provenance', 'frustration')),
  cited_slugs text[] not null default '{}',
  cited_chunk_ids uuid[] not null default '{}',
  model_flags text[] not null default '{}',
  answer_chars integer,
  answer_text text check (char_length(answer_text) <= 8000),
  sampled boolean not null default false,
  judge_verdict text check (judge_verdict in ('correcte', 'partielle', 'incorrecte', 'refus')),
  judge_unsupported integer,
  judge_sources_ok boolean,
  created_at timestamptz not null default now(),
  text_expires_at timestamptz not null default now() + interval '90 days'
);
alter table public.assistant_answers enable row level security; -- aucune politique : clé serveur seulement
create index assistant_answers_created_idx on public.assistant_answers (created_at);
create index assistant_answers_expires_idx on public.assistant_answers (text_expires_at) where answer_text is not null;
comment on table public.assistant_answers is
  'Réponses de l''assistant, masquées, sans lien avec le compte. Texte effacé après 90 jours, ligne après 13 mois.';

-- Retour positif (ajout : les valeurs existantes restent valides).
alter table public.assistant_feedback drop constraint if exists assistant_feedback_reason_check;
alter table public.assistant_feedback
  add constraint assistant_feedback_reason_check check (reason in ('faux', 'incomplet', 'pas_clair', 'autre', 'utile'));
```

Note : vérifier le nom réel de la contrainte `check` (`\d assistant_feedback`) avant d'écrire le `drop`.

## 7. Ordre de mise en œuvre proposé

1. **Sans migration, tout de suite** : la section « Assistant » de `/confidentialite` et la ligne d'information sous le champ. Texte à valider.
2. Migration (circuit de l'app), puis écriture dans `answer.ts`, protégée comme `logQuery` : si la table n'existe pas encore, aucune erreur visible.
3. Retours 👍 / 👎 sur le site, et `utile` côté app (équipe app).
4. Cron de purge, puis page d'admin « Qualité de l'assistant ».
5. Correcteur hebdomadaire sur l'échantillon.
