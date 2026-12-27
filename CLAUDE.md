# DALILI STUDY

## Mission

Dalili Study exists to become the most trusted platform for international students who want to study in France.

The objective is not to create pages.

The objective is to build the best platform for helping international students succeed before, during and after moving to France.

Every page should provide more value, more trust and a better user experience than competing websites.

Primary competitors:

- Campus France
- Studyrama
- L'Étudiant
- Study.eu
- Mastersportal
- Top Universities

Every feature should outperform competitors in usefulness, clarity, trustworthiness and user experience.

---

# Product Vision

DALILI is not a blog.

DALILI is an intelligent platform that helps international students make decisions.

Every page should help answer real questions.

Never create content just to increase page count.

---

# Product Principles

Always optimize for:

1. User Value
2. Trust
3. Clarity
4. Conversion
5. SEO
6. GEO (Generative Engine Optimization)
7. AI Search
8. Accessibility
9. Performance
10. Maintainability

Never optimize only for Google.

Always prioritize the student experience.

---

# Development Philosophy

Think before coding.

Always understand the architecture before modifying files.

Avoid duplicate code.

Prefer improving existing components over creating new ones.

Every modification should improve the overall quality of the project.

---

# Architecture

Framework

- Next.js App Router
- React
- TypeScript

Main folders

```
app/
components/
content/
lib/
hooks/
styles/
public/
```

Before creating a new file:

- Search existing components.
- Search existing utilities.
- Search existing hooks.

Reuse existing code whenever possible.

---

# Component Rules

Components should be:

- reusable
- composable
- small
- typed
- accessible

Avoid giant components.

Avoid duplicated UI.

Prefer composition over inheritance.

---

# TypeScript

Always:

- Use strict typing.
- Avoid any.
- Infer types whenever possible.
- Prefer interfaces for public objects.
- Prefer type aliases for unions.

---

# React Rules

Prefer:

- Server Components
- Suspense
- Streaming
- Lazy loading
- Memoization only when useful

Avoid unnecessary client components.

---

# Styling

Maintain a premium visual identity.

Prioritize:

- consistency
- spacing
- readability
- accessibility

Avoid inconsistent spacing.

Avoid random colors.

---

# Performance

Always optimize for:

Core Web Vitals

Largest Contentful Paint

Interaction to Next Paint

Cumulative Layout Shift

Minimize:

- JavaScript
- hydration
- bundle size

Prefer:

- Image optimization
- next/image
- lazy loading
- code splitting
- dynamic imports

---

# SEO

Every page should include:

- title
- meta description
- canonical
- Open Graph
- Twitter cards
- structured data when relevant
- internal links
- FAQ schema where appropriate

Content should answer the complete search intent.

---

# AI Search

Optimize pages for:

- ChatGPT
- Claude
- Gemini
- Perplexity

Write concise factual sections.

Use semantic headings.

Answer likely follow-up questions.

Prefer entity-rich content.

---

# Universities

Every university page should include whenever possible:

- overview
- rankings
- tuition
- admissions
- deadlines
- scholarships
- housing
- campus
- student life
- international students
- FAQ

---

# Cities

Every city guide should include:

- overview
- cost of living
- housing
- transportation
- safety
- weather
- jobs
- nightlife
- advantages
- disadvantages
- universities
- FAQ

---

# Content Rules

Every article should:

- answer real questions
- include examples
- include practical advice
- include useful tables when relevant
- include internal links
- outperform competitors

Never write thin content.

---

# Accessibility

Always:

- semantic HTML
- alt attributes
- keyboard navigation
- sufficient contrast
- ARIA only when needed

---

# Graphify

This repository contains a Graphify knowledge graph.

Location:

```
graphify-out/
```

Always use Graphify before exploring the project.

Workflow:

1. Query Graphify.
2. Identify relevant files.
3. Read only required files.
4. Modify the implementation.
5. Update the graph.

For architecture questions:

```
graphify query "<question>"
```

For relationships:

```
graphify path "<A>" "<B>"
```

For explanations:

```
graphify explain "<concept>"
```

For architecture overview:

```
graphify-out/GRAPH_REPORT.md
```

Avoid scanning the entire repository unless Graphify cannot answer.

---

# Updating Graph

After significant code changes run:

```
graphify update . --no-cluster
```

When architecture changes significantly:

```
graphify cluster-only .
```

Git hooks automatically keep the graph updated after commits.

---

# Before Writing Code

Always:

- understand the problem
- inspect Graphify
- inspect existing implementation
- reuse existing logic
- avoid duplication

Never rewrite working code without reason.

---

# Code Review Checklist

Before finishing:

- Does it compile?
- Is TypeScript clean?
- Is ESLint clean?
- Is accessibility preserved?
- Is SEO preserved?
- Is performance preserved?
- Is code reusable?
- Is documentation still accurate?

---

# Goal

Every change should move DALILI closer to becoming the reference platform for international students studying in France.

Prefer quality over quantity.

Prefer maintainability over shortcuts.

Always leave the codebase better than you found it.
---

# SEO / GEO / Growth — mémoire opérationnelle

Documentation vivante : `docs/seo/` (lire `SEO-BACKLOG.md` et `SEO-CHANGELOG.md` avant toute tâche SEO).

- `SEO-AUDIT-VALIDATION.md` — constats vérifiés et causes exactes dans le code
- `SEO-BACKLOG.md` / `SEO-ROADMAP.md` — priorités P0-P3, sprints, paliers de croissance
- `SEO-KEYWORD-MAPPING.md` — une intention = une URL (vérifier avant de créer une page)
- `ANALYTICS-TRACKING.md` — plan de mesure GA4 (aucune donnée personnelle vers GA4)
- `GEO-STRATEGY.md`, `CONTENT-STRATEGY.md`, `GROWTH-STRATEGY.md`, `SEO-CHANGELOG.md`

## Réécritures SEO : aucune connaissance utile perdue (règle permanente)
Avant de livrer toute réécriture, fusion ou suppression de contenu (article, FAQ, page outil, page pays ou ville) :
1. Comparer l'ancienne et la nouvelle version : intertitres, questions de FAQ, tableaux, chiffres, dates, adresses, conseils pratiques et cas particuliers par pays (`git diff`, ou la liste des intertitres et des FAQ avant et après).
2. Ne retirer une information que si elle est incorrecte, obsolète, redondante ou invérifiable ; la remplacer par la version vérifiée et datée plutôt que de la supprimer quand la question reste légitime.
3. En cas de fusion ou de redirection, reporter les informations uniques de la page retirée dans la page conservée.
4. Signaler dans le changelog ce qui a été retiré et pourquoi, puis vérifier les réponses de l'assistant sur les sujets touchés après la resynchronisation.

## Données privées
- Exports GSC / GA4 / Semrush, classeur d'audit et rapports : `/.seo-private/` (ignoré par Git). Ne jamais les déplacer dans le dépôt suivi ni les publier.
- Python d'analyse : `/.seo-private/.venv/bin/python -I` (pandas, openpyxl).
- Supabase de production (`dalili.web`) : lecture d'agrégats uniquement, jamais d'emails ni de contenu de question dans les documents.
- Un seul projet Supabase applicatif existe (`dalili.web`) : `npm run dev` avec `.env.local` vise vraisemblablement la production (base + envoi d'emails Resend). Ne pas soumettre de formulaires en local sans environnement de test. Ne jamais lire `.env.local`.

## Commandes réelles
`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm test` (tests des scripts : synchronisation, contrat de l'API) · `npm run contract:check -- --base <url>` (contrat de l'API de contenu lue par l'app, dates Campus France du parcours) · `node scripts/check-claims.mjs [--page slug]` (affirmations sensibles sans source) · `node --env-file=.env.local scripts/assistant-benchmark.mjs` (benchmark du seuil, lecture seule ; génération seulement si `ANTHROPIC_API_KEY` est disponible) · `node --env-file=.env.local scripts/assistant-e2e.mjs [--free]` (assistant de bout en bout, sans écriture en base) · tests payants : crédit partagé avec la production, plafond cumulé de 1 € (`scripts/lib/api-budget.mjs`, `docs/GUIDES-A-ECRIRE.md` §9) · `npm run seo:check -- --base <url>` (statut, canonical, og:image, H1, JSON-LD, maillage de toutes les URL du sitemap ; défaut http://localhost:3000) · `npx tsx scripts/check-content.ts` (API de contenu, chiffres) · `npx tsx scripts/check-assistant.ts` (briques déterministes de l'assistant, voir l'en-tête pour les variables) · Playwright installé, aucune suite.

## Sources de vérité
Chiffres réglementaires (montants, plafonds) : `lib/data/regulatory-figures.ts` — à mettre à jour et à citer plutôt que de recopier un montant dans un article.
Calendrier Campus France (dates limites par pays, rentrée 2027) : données dans `lib/data/campus-france-calendar.json`, typées par `lib/data/campus-france-calendar.ts` — alimente l'article calendrier, les encadrés des guides pays, l'outil `/calendrier`, le parcours de l'app (`journey.json › campus-france › official`) et la base de l'assistant (texte généré par `generate-embeddings`). Les dates reprises en texte (FAQ, guides pays) doivent être mises à jour en même temps ; la CI vérifie qu'aucune étape du parcours ne tombe après une date limite officielle.
Règle : aucun montant ni date sans source officielle consultée et datée ; si la source officielle est muette ou inaccessible, écrire « non publié au JJ/MM/AAAA » plutôt qu'un chiffre. Clusters éditoriaux : `CLUSTER_MAP` dans `lib/blog.ts`. Pays : `lib/content/api.ts › buildCountries()`.

## Écosystème site + application mobile
L'app Expo (`~/Desktop/dalili-app`, dépôt séparé, **ne jamais la modifier depuis ce projet**) lit le contenu du site (`/api/content/v1/*`), utilise son assistant (`/api/v1/assistant`), ses routes `app/api/v1/*`, `hooks`, `cron`, `admin`, et partage la base `dalili.web`. Avant de toucher un slug, `lib/content/*`, `lib/data/regulatory-figures.ts`, `lib/tools/budget.ts`, `lib/assistant/*` ou une route `api/v1` : règles d'impact dans `docs/seo/ECOSYSTEM-WEB-APP.md` §6 (contrats : ajout seulement, jamais de clé renommée ni supprimée). Migrations de la base partagée : par le circuit de l'app (`supabase/migrations/`, `npm run test:migrations`, sauvegarde, feu vert).

## Git : commandes à fournir au fondateur (règle permanente, dalili-next et dalili-app)
À la fin de chaque sprint ou de chaque modification importante **validée et testée** :
1. Vérifier `git status`, la branche courante, les commits déjà faits et ce qui est déjà sur GitHub (`git log origin/<branche>..`) pour ne rien recommiter ni oublier.
2. Vérifier qu'aucun fichier confidentiel ne part : `.env*`, `.seo-private/` (exports, sauvegardes), clés, jetons, emails personnels, `.claude/settings.local.json`.
3. Donner **un seul bloc de code exécutable** dans le terminal VS Code : `git switch <branche>` si besoin, `git add` **fichier par fichier** (jamais `git add -A` ni `git add .`), `git commit -m` avec un message professionnel et descriptif en français, `git push` avec le **vrai nom de la branche** (`-u origin <branche>` si elle n'existe pas encore sur GitHub), puis `gh pr create` si une PR est nécessaire.
4. Claude ne commite pas, ne pousse pas et ne fusionne pas lui-même : il attend la confirmation (« poussé », « fusionné ») puis vérifie GitHub, la CI et la production.
Dans `dalili-app`, la règle n° 12 de son `CLAUDE.md` dit déjà la même chose ; ce projet ne modifie pas l'app.

## Règles de déploiement
CI : `.github/workflows/quality.yml` (lint, typecheck, build sans secrets, `seo:check`) sur chaque PR et sur main.
Après toute modification de `content/` fusionnée en production : resynchroniser la base de l'assistant, sinon il répond avec l'ancien contenu — `npm run generate-embeddings -- --dry-run` (lecture seule, plan titre par titre) puis `npm run generate-embeddings` (écrit dans `content_chunks` en production : à lancer par le fondateur ; sauvegarde automatique avant écriture dans `.seo-private/embeddings-backups/`). Supabase en plan Free : pas de sauvegarde restaurable côté Supabase → `npm run embeddings:backup -- export` (instantané, lecture seule) et `npm run embeddings:backup -- restore --from=<fichier>` (simulation ; `--apply` pour écrire). Seuil de l'assistant : 0,55 depuis le 01/12/2026 (validé par le fondateur après le benchmark PRD-001c ; `DEFAULT_RELEVANCE_THRESHOLD` dans `lib/assistant/answer.ts`, remplaçable par `ASSISTANT_RELEVANCE_THRESHOLD` sur Vercel, borné 0,5-0,75 ; site et app).
Pas de `git push` ni de déploiement Vercel sans validation explicite. Branche dédiée par sprint (`seo/sprint-N-…`). Aucune modification des propriétés GA4 / Search Console sans validation.

## Identifiants techniques
GA4 `G-95T08PB2MV` (propriété 544283467, chargée par le code ; sa balise transmet aussi à `G-PFWTW8EYTE`, propriété 544258092, celle de l'audit) · GTM `GTM-WTNNC952` (vide au 30/11/2026) · GSC `sc-domain:dalili.study`.

## Graphify
La CLI `graphify` n'est pas installée sur ce poste et `graphify-out/GRAPH_REPORT.md` date du 06/08/2026 (périmé). En attendant, exploration ciblée avec grep/find.
