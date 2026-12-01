# Écosystème Dalili : site + application

> Analyse du 01/12/2026 (mise à jour au sprint 5 ; stratégie de lancement : `APP-LAUNCH-STRATEGY.md`), en lecture seule, de l'application (`~/Desktop/dalili-app`, dernier commit du 16/11/2026) et du site. Sources : documents de l'app (`CLAUDE.md`, `docs/ETAT.md`, `ROADMAP.md`, `VISION.md`, `AUDIT.md`, `SUPABASE.md`), son code (`src/`, `supabase/migrations/`), le code du site et la base `dalili.web` (agrégats uniquement).
> Aucun fichier de l'app n'a été modifié. Ce document est la référence côté site ; la référence côté app reste `dalili-app/docs/VISION.md`, dont il reprend le principe sans le contredire.

## 1. Rôles

| | Site `dalili.study` | Application Dalili |
|---|---|---|
| Rôle | **Acquisition** : SEO, GEO (réponses IA), outils gratuits, liste d'attente | **Accompagnement, personnalisation, fidélisation** : parcours, rappels, mentors, communauté, coffre de documents |
| Public | Tout étudiant qui cherche une réponse | L'étudiant engagé dans son projet, puis installé en France |
| Mesure | GA4 (sans donnée personnelle) | PostHog UE, après accord, anonyme (13 événements) |

Principe commun (VISION de l'app, §1) : **une source, un cerveau, une base, deux vitrines.**
- **Une source** : le contenu administratif (guides, chiffres, parcours, lexique, formule du budget) vit dans le site. L'app le lit par `/api/content/v1/*` et n'écrit jamais un montant ni une démarche en dur.
- **Un cerveau** : l'assistant est `lib/assistant/answer.ts` du site. Le site l'appelle par `/api/assistant` (anonyme, limité par IP), l'app par `/api/v1/assistant` (session Supabase, quota par compte, contexte pays et étape).
- **Une base** : le projet Supabase `dalili.web` (plan Free) porte les tables du site et celles de l'app.
- **Le site est aussi le serveur de l'app** : suppression de compte, appels vidéo, notifications, tâches planifiées et administration y vivent.

## 2. L'application : ce qui existe réellement

**Stack** : Expo SDK 58, React Native 0.88, React 19.3, Expo Router, Reanimated 4, Skia, Zustand, React Query, i18next (FR / AR avec RTL / EN), PostHog UE, Daily (vidéo). 257 fichiers TypeScript, 15 domaines dans `src/features/`, 121 commits du 17/10 au 16/11/2026.

**Fonctionnalités codées** (feuille de route du MVP faite au 08/11, sauf la règle des mineurs) :
- Parcours-quête personnalisé (étapes du site, progression, tâches perso, billet, « Ton chemin »), rappels locaux 7 jours et la veille de chaque échéance.
- Guides et lexique lus depuis le site, avec un instantané hors ligne (`assets/content/`, **du 20/10**).
- Dalili IA en pleine page (cerveau du site : streaming, sources, actions, voix, signalement, demande de guide).
- Mentorat vérifié (candidature avec titre de séjour et certificat, charte, validation dans l'admin du site), créneaux, avis, messagerie temps réel, pièces jointes, appels vidéo Daily, signaler / bloquer.
- Communauté par ville (groupes, événements, posts, commentaires, cœurs), écoles partenaires (Digital Campus Nantes), coffre « Mes documents » (scanner, Face ID), budget, SOS, notifications push, mode sombre.

**Qualité** : 73 tests Jest ; migrations testées en local avant la prod (`npm run test:migrations`, 402 vérifications de sécurité RLS) ; sauvegarde et script d'annulation avant chaque migration.

**Niveau réel** : MVP **complet dans le code, pré-lancement**. Builds EAS de prévisualisation, pas de publication sur les stores. Usage en base au 01/12/2026 : 8 comptes, 3 profils, 1 mentor validé, 25 questions à l'assistant depuis l'app (145 depuis le site). Restent : tests sur iPhone à deux comptes, règle des mineurs, relecture de la charte et de l'arabe (décisions des fondateurs).

## 3. Ce qui est partagé, et qui en est propriétaire

| Brique | Code (dépôt) | Utilisée par | Contrat |
|---|---|---|---|
| Guides MDX, villes, universités | site `content/`, `lib/` | pages du site ; app via `manifest.json`, `guides/[slug]` | slugs, blocs, `keyFacts`, FAQ, `updatedDate` |
| Chiffres réglementaires | site `lib/data/regulatory-figures.ts` | pages ; app via `figures.json` (`verified` / `pending`) | forme typée dans l'app `src/data/content.ts` |
| Parcours (étapes, décalages, guides par pays) | site `lib/content/journey.ts` | app via `journey.json` (dates = arrivée + `offsetDays`, rappels) ; actions de l'assistant | idem |
| Lexique, pays, villes, formule du budget | site `lib/content/api.ts` | app (`glossary`, `countries`, `cities`, `tools` + cas de test du budget) | l'app recalcule le budget avec sa copie, vérifiée par `tools.json › cases` |
| Assistant (recherche, seuil, prompt, citations) | site `lib/assistant/*` | site et app | flux NDJSON ; seuil `ASSISTANT_RELEVANCE_THRESHOLD` commun |
| Base de connaissances `content_chunks` | site `scripts/generate-embeddings.mjs` | assistant des deux vitrines | index unique `(slug, source_type, heading)` |
| API de l'app | site `app/api/v1/*` (account, assistant, call, notify), `api/hooks/notify`, `api/cron/attachments` | app, base (webhook) | auth par session Supabase ou secret |
| Administration | site `/admin`, `app/api/admin/*` | fondateurs | jeton `ADMIN_TOKEN` |
| Schéma Supabase | **app** `supabase/migrations/` (31 migrations, 17/10 → 09/11) ; site : 5 migrations jusqu'au 25/09 et `supabase/schema.sql` périmé | les deux | RLS testée par l'app |
| Emails | site (Resend) | liste d'attente, outils, notifications futures | — |

## 4. Fonctionnalités communes : qui fait quoi (rien n'est à reconstruire)

| Besoin | Site | App | Règle |
|---|---|---|---|
| Comprendre une démarche | guides (SEO/GEO) | fiche d'étape = guide du site | l'app ne réécrit pas, le site corrige |
| Planifier | `/calendrier` (générique par pays, dates officielles Campus France depuis le sprint 3) | Parcours-quête personnel + rappels | **à aligner** (voir §5.1) |
| Budget | `/simulateur` | outil budget | une formule (`lib/tools/budget.ts`), copie de l'app vérifiée par cas de test |
| Poser une question | widget et `/assistant` | Dalili IA | un seul cerveau |
| Documents à préparer | `/checklist` (PDF) | coffre « À préparer » | listes à tirer d'une même source (guides / parcours) |
| Être accompagné | — | mentors, communauté, messagerie, appels | uniquement dans l'app ; le site ne crée pas d'espace connecté |
| Continuité site → app | liste d'attente (76 inscrits au 01/12 : web 49, simulateur 21, calendrier 4, comparateur 2) | — | M5 non fait : pas de `tool_results`, pas de `claim_site_history()`, pas de `.well-known` (404) |

## 5. Incohérences et risques constatés

### 5.1 Date de l'étape « Campus France » dans l'app — ✅ corrigée au sprint 5
`journey.ts` place l'étape `campus-france` à `offsetDays: -210` (« 6 à 8 mois avant »). Pour une arrivée au 01/09/2027, l'app affiche le **03/02/2027** et rappelle le 27/01 et le 02/02, alors que les dates officielles sont le **15/12/2026** pour la Licence 1 (11/12 en Tunisie) et entre le 15/12/2026 et le 01/02/2027 pour les autres niveaux (`lib/data/campus-france-calendar.ts`). L'outil `/calendrier` du site est juste depuis le sprint 3 ; le parcours de l'app ne l'est pas. Exposition actuelle quasi nulle (app non publiée, 3 profils). → **ECO-002, fait au sprint 5** : étapes avant candidature recalées (bourses −350, TCF −340, école −325, documents −315, Campus France −300 jours) ; pour toute arrivée du 15/08 au 30/09/2027, l'étape tombe entre l'ouverture (01/10/2026) et la date limite la plus précoce (11/12/2026) ; champ ajouté `official` (dates par pays, `unpublished` pour la Côte d'Ivoire) ; invariant vérifié en CI (`scripts/check-content-contract.mjs`). Hors de cette fenêtre d'arrivée, la date reste indicative : l'app pourra lire `official` pour afficher la date exacte (proposition pour son équipe).

### 5.2 Instantané hors ligne de l'app du 20/10
Il n'a ni le calendrier Campus France, ni les guides CVEC et « 17 ans », et garde les anciens chiffres (frais Campus France Maroc, TCF Maroc, montants de bourses). À refaire par l'app (`npm run content:snapshot`) après chaque lot de corrections du site. En ligne, l'app suit le site sans mise à jour : après la fusion du sprint 4, elle affiche « ≈ 1 900 MAD » sourcé au lieu de « À vérifier » (contrat inchangé, vérifié dans `displayFigure`).

### 5.3 Base de l'assistant : synchronisée le 01/12/2026
82 extraits indexés, 8 supprimés, 2 193 au total, vérifications faites (`SEO-CHANGELOG.md`). Sprint 5 (synchronisé le 01/12, 2 200 extraits) : titres de source à jour (0 page divergente), 1 115/1 115 ancres valides, calendriers officiels lisibles par l'assistant des deux vitrines.

### 5.4 Politique de seuil : une décision existait déjà
`docs/GUIDES-A-ECRIRE.md` §3.4 (19/10) : « ne pas abaisser le seuil globalement ; 0,55 seulement si le guide en tête est aussi trouvé par le plein texte ». Ma recommandation du sprint 4 (0,55 global) allait contre cette décision ; elle est retirée. Le seuil reste à 0,60 (décision du fondateur du 01/12) et le benchmark compare trois variantes (PRD-001b).

### 5.5 Deux analyses des refus de l'assistant
`docs/GUIDES-A-ECRIRE.md` (19/10, suivi hebdomadaire prévu) et le diagnostic PRD-001 du sprint 4 portent sur le même journal. Référence unique désormais : `GUIDES-A-ECRIRE.md` (sujets à écrire, recherche) ; le backlog SEO renvoie vers lui.

### 5.6 Gouvernance du schéma
Les vraies migrations de la base partagée sont dans le dépôt de l'app, avec tests RLS, sauvegarde et advisor. Le `supabase/schema.sql` du site est périmé (audit de l'app, S15). Toute évolution de schéma voulue par le site (recherche hybride `tsvector`, `tool_results`) passe par ce circuit.

### 5.7 Points ouverts relevés dans l'app (à suivre par les fondateurs, aucun n'a été modifié)
- Clés `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `ANTHROPIC_API_KEY` exposées autrefois sur des Preview Vercel : rotation prévue « plus tard » (`ETAT.md`), et 4 branches mortes peuvent encore servir de vieilles Preview.
- Plan Free : aucune sauvegarde automatique, 1 Go de stockage pour tout le projet, alors que l'app stocke des documents d'identité (coffre) → passage en Pro avant les premiers vrais étudiants (`SUPABASE.md` §6).
- Vercel est un point unique de panne pour les deux produits (contenu, IA, notifications, appels).
- Documentation de l'app : `ROADMAP.md` cite encore une Edge Function Claude (`DALILI_AI_MODEL`) supprimée ; l'assistant réel utilise le modèle du site.
- Mesure séparée : GA4 (site) et PostHog (app) sans identifiant commun, volontairement. Le passage site → app se mesurera par la source de la liste d'attente et des liens marqués (UTM) vers les stores.

## 6. Conséquences des changements du site sur l'app : règles

Avant toute modification du site, vérifier la colonne de droite.

| Changement côté site | Effet sur l'app | À faire |
|---|---|---|
| Renommer, fusionner ou supprimer un guide (SEO-006) | `journey.json` pointe vers des slugs ; liens de l'app ; extraits de l'assistant | mettre à jour `journey.ts`, garder l'ancien slug servi par l'API ou redirigé, resynchroniser |
| Modifier la structure d'un guide (H2, `KeyFacts`, FAQ) | blocs, résumé et chiffres clés de la fiche dans l'app | vérifier le rendu `guides/[slug]` ; resynchroniser l'assistant |
| Changer un chiffre (`regulatory-figures`) | affiché tel quel dans l'app (« ≈ ») | ajout uniquement (jamais renommer une clé) ; source et date obligatoires |
| Changer `journey.ts` (étapes, `offsetDays`, guides) | dates et rappels de l'app | les valeurs peuvent changer, la forme ne change que par ajout |
| Changer `lib/tools/budget.ts` | la copie de l'app diverge | mettre à jour `tools.json › cases` ; prévenir l'app (`npm run check:budget`) |
| Changer `lib/assistant/*` ou le seuil | réponses des deux vitrines | benchmark sur les deux canaux ; jamais de seuil abaissé sans validation |
| Toucher `app/api/v1/*`, `hooks`, `cron`, `admin` | fonctionnement de l'app | hors périmètre des sprints SEO ; seulement avec un plan partagé |
| Migration Supabase | les deux | par le circuit de l'app (§5.6) |
| Titres, metas, maillage, pages SEO, OG, analytics du site | aucun | — |

Depuis le sprint 5, la CI le vérifie : `npm run contract:check` contrôle la forme de chaque JSON lu par l'app (miroir de `dalili-app/src/data/content.ts`), les références (chiffres, guides, étapes, lexique), l'invariant des dates Campus France et l'absence de clé retirée (`scripts/contract/content-v1.baseline.json`, établie sur la production du 01/12/2026). Les sprints 1 à 4 ont été relus avec ces règles : aucun n'a modifié la forme d'un contrat. Le sprint 3 (Tunisie) et le sprint 4 (Maroc) ont fait passer des chiffres de `pending` à `verified`, ce que l'app gère.

## 7. Le parcours de l'écosystème et ses indicateurs

```
Recherche Google / réponse IA ─► page du site (réponse vérifiée, sourcée)
   ─► outil ou assistant (simulateur, calendrier, question) ─► liste d'attente (email)
   ─► app : onboarding, parcours personnel, rappels ─► mentor, communauté, coffre
   ─► installé en France : témoignages, données anonymes, questions sans réponse
   ─► nouveaux guides et chiffres sur le site (la boucle se referme)
```

| Étape | Indicateur | Source |
|---|---|---|
| Acquisition | clics organiques, citations IA, sessions IA | GSC, GA4 |
| Conversion site | inscriptions à la liste, usages d'outils, 1re question | GA4 (`waitlist_signup`, `simulator_complete`, `assistant_first_question`) |
| Passage vers l'app | installations depuis le site | UTM des liens stores (à créer au lancement) |
| Activation app | onboarding terminé, 1re étape cochée | PostHog |
| Fidélisation | actifs à 30 jours, étapes cochées par mois, appels mentor | PostHog, base (agrégats) |
| Qualité commune | taux de refus de l'assistant par canal | `assistant_queries` (hebdo, `GUIDES-A-ECRIRE.md`) |

Le site ne promeut l'app qu'une fois téléchargeable : pas de bouton vers une app absente des stores.
