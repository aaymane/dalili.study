# Journal SEO / GEO / Tracking

Chaque entrée : date · ID backlog · fichiers · URL concernées · état avant (title/meta/H1/position si page à trafic) · tests réalisés · date de relecture.

## 2026-11-30 — Sprint 0 : validation de l'audit (aucune modification du site)
- Audit Excel (20 onglets) et rapport stratégique relus ; données brutes copiées dans `/.seo-private/` (ignoré par Git, ajouté à `.gitignore`).
- Re-vérifications production : og:image articles 500, `/og-image.jpg` 404, `/logo.png` 404, `/pays` 404, canonical légales → accueil, JSON-LD dupliqué sur l'accueil.
- Cause de l'erreur 500 OG identifiée et reproduite : dégradé CSS sans direction non supporté par Satori. Correctif validé en test isolé (non appliqué).
- GSC : page compte bloqué 77 vs 143 clics (28 j), CTR 2,5 → 1,7 %.
- GTM-WTNNC952 constaté vide. Aucun consentement cookies.
- Supabase (lecture seule, agrégats) : 44 inscriptions et 75 questions assistant site sur 1/9–30/11 ; repli assistant ≈ 40 %.
- Documentation créée : `docs/seo/*`.
- Limites : GA4 Admin non chargé ; PSI non relancé ; Semrush et assistants IA tiers non consultés.

## Référence avant sprint 1 (à comparer à J+28)
| Indicateur | Valeur |
|---|---|
| Clics GSC 28 j | 849 |
| Impressions GSC 28 j | 84 k |
| CTR 28 j | 1,0 % |
| Pages indexées / non indexées | 91 / 52 |
| « Explorée, non indexée » | 34 |
| og:image valides | ≈ 1 page (checklist) |
| Événements clés GA4 | 0 |
| Inscriptions (Supabase, nov.) | 15 |

## 2026-11-30 — Sprint 1 (branche `seo/sprint-1-fondations`, non déployé)
**Contrôle `node scripts/seo-check.mjs`** — prod avant : 1/133 pages conformes, 97 og:image en erreur (77×500, 20×404), 47 twitter:title hérités de l'accueil, 4 orphelines, 35 faiblement liées. Build local après : **133/133 conformes, 107/107 og:image valides, 0 orpheline** ; piliers pays et villes : de 0–2 à 132 liens entrants (HTML serveur). Titles/metas existants inchangés (sauf `/pays`, nouvelle page).
- SEO-001 : dégradé Satori corrigé (`app/blog/[slug]/opengraph-image.tsx`) ; `public/og-image.png` + `public/logo.png` générés (`scripts/generate-brand-images.mjs`) ; constantes dans `lib/seo.ts` ; image Caen manquante → repli (`lib/public-assets.ts`).
- SEO-002 : Organization/WebSite uniques avec `@id` ; auteur « Équipe Dalili » = Organization ; SearchAction et profils inexistants (facebook.com/dalili.guide, @dalilistudy) retirés.
- SEO-003 : canonical/og:url globaux supprimés ; pages légales noindex,follow + canonical auto-référent ; twitter:* hérités de chaque openGraph.
- SEO-004 : `/pays` (hub), `components/SiteFooter.tsx` (liens serveur), Navbar en double et footer `ssr:false` du blog retirés, lien pilier dans `ClusterLinks`, lien université → ville, sitemap sans lastmod fictif.
- PERF-001 : GTM-WTNNC952 retiré du code (conteneur publié v1 vide : 0 balise/déclencheur/règle ; conteneur distant conservé).
- TRK-001 : `lib/analytics.ts` + `components/AnalyticsListener.tsx` ; 7 des 10 événements testés dans Chrome (API simulées) : assistant_open/first_question/question/fallback, waitlist_signup, checklist_download, cta_click ; aucune PII dans les hits `g/collect`.
- Tests : tsc OK, lint OK, build OK, seo-check OK, visuel desktop + mobile 390 px (article, /pays, footer, /villes, Caen).
- **Risques / à faire** : 2ᵉ destination GA4 `G-PFWTW8EYTE` configurée dans la balise Google (hors code) — à identifier ; collecte auto des données utilisateur à vérifier ; consentement CNIL absent ; tests restants : simulateur, calendrier, comparateur, partenaires, DebugView ; universités à 2 liens entrants.

### 2026-11-30 — Correctif : build de préproduction Vercel
- **Problème** : 1er build de préproduction (PR #3) en échec : « Failed to collect page data for /api/admin/waitlist ». Aucune préproduction n'avait jamais réussi (tout était poussé sur `main`).
- **Cause** : `lib/supabase-admin.ts` créait le client avec `SUPABASE_SECRET_KEY` au chargement du module ; cette clé n'existe (volontairement) qu'en Production sur Vercel. Reproduit en local en vidant les secrets.
- **Solution** : client créé à la première utilisation (Proxy, API inchangée) ; erreur explicite si la clé manque à l'exécution. Pas d'ajout de la clé secrète en Preview (accès complet à la base de production depuis chaque branche).
- **Tests** : build avec environnement Preview simulé OK ; build complet OK ; lint OK ; test unitaire du client (from/select, rpc, storage, auth.admin, instance unique, erreur sans clé).
- **Risque restant** : en préproduction, les routes qui écrivent en base (inscription, outils, assistant) répondent en erreur — attendu, la préproduction sert à valider le rendu et le SEO.

### 2026-11-30 — Vérification de la préproduction Vercel (PR #3, commit 1a97a6f)
- Build Vercel : succès (après le correctif `supabase-admin`).
- Contrôle de toutes les URL depuis Chrome (session Vercel, préproduction protégée) : **133/133 pages en 200 et conformes** (title, description, canonical, og:*, twitter:*, H1 unique, JSON-LD), **107/107 og:image valides** (image/png, 75 à 237 Ko), 0 page orpheline, 0 page chargeant GTM. Accueil : Organization + WebSite + FAQPage (une fois chacun). Article : Organization, WebSite, Article, FAQPage, BreadcrumbList.
- `cta_click` vérifié en préproduction avec `destination=/simulateur` (correctif du filtre appliqué) ; aucune erreur console au chargement d'un article.
- Title de la page compte bloqué inchangé.
- Restent faiblement liées : 11 pages universités (2 liens entrants) → sprint 2 (LNK-001).

### 2026-11-30 — Sprint 1 en production (PR #3 fusionnée, commit 2e8c8ae)
- Déploiement Vercel production : succès.
- `node scripts/seo-check.mjs --base https://dalili.study` : **133/133 pages conformes, 107/107 og:image valides** (avant : 1/133 et 97 en erreur), 0 orpheline, GTM absent.
- Actions fondateur : GSC « Valider la correction » (5xx) + demande d'indexation de `/pays` ; GA4 : marquer les événements clés dès leur apparition (24-48 h).
- Relecture KPI prévue le 28/12/2026 (J+28) : pages « Explorée, non indexée » (référence 34), indexation des villes et piliers pays, sessions Organic Social/Referral, premiers taux de conversion.

## 2026-11-30 — Sprint 2 (branche `seo/sprint-2-croissance`)

### Actions dans les outils (faites)
- GSC : « Valider la correction » lancée sur le motif *Erreur serveur (5xx)* ; indexation demandée pour `/pays`, `/villes`, `/villes/etudier-a-bordeaux` (Lyon et le pilier Tunisie étaient déjà indexés : les exports de l'audit étaient antérieurs) ; sitemap renvoyé.
- GA4 : deux propriétés, toutes deux au fondateur — `G-95T08PB2MV` (compte « Aymane », propriété 544283467, chargée par le code) qui transmet tout à `G-PFWTW8EYTE` (compte « aymane », propriété 544258092, celle de l'audit). Pas de fuite vers un tiers.
- GA4 (544283467) : collecte des données fournies par l'utilisateur active mais **collecte automatique désactivée** (aucun email récupéré automatiquement, confirmé par les tests réseau). Signaux Google **activés** : désactivation refusée par le garde-fou de Claude Code → à faire par le fondateur.
- Événements clés : impossibles à marquer avant leur apparition dans « Événements récents » (~24 h).

### SEO-005 — Page compte bloqué (`/blog/compte-bloque-visa-etudiant-france-guide`)
- **Avant** : title/H1 « Compte bloqué étudiant France Tunisie : montant 2026 » ; meta « … montant 2026 (615 € puis 877,50 €) … » ; GSC 28 j : 77 clics (vs 143), 4,46 k impr. (vs 5,66 k), CTR 1,7 % (vs 2,5 %), position 4,2 (vs 3,9).
- **Preuve (GSC 3 mois, 360 requêtes)** : Tunisie 515 impr. CTR 5,8 % ; Maroc 270 impr. **CTR 0,4 %** ; montant 302 impr. CTR 1,3 % ; générique 2 414 impr. CTR 3,4 % ; « compte bloqué » 447 impr. pos. 6,6, 0 clic. La meta mettait en avant un montant périmé depuis le 1er août.
- **Après** : title/H1 « Compte bloqué étudiant France 2026 : montant, Maroc, Tunisie » ; meta « 877,50 €/mois depuis le 1er août 2026 (10 530 €/an) … Maroc et Tunisie … » ; introduction et encadré au présent (montant en vigueur en premier) ; liens vers les piliers Maroc et Tunisie et vers le simulateur ; `updatedDate` 2026-11-30. **H2 inchangés** (ancres affichées par Google), URL, FAQ, tableaux et contenus inchangés.
- Montant revérifié le 30/11/2026 sur service-public.gouv.fr (F2231 : « ressources au moins égales à 877,5 € par mois », page vérifiée le 01/08/2026), cohérent avec `lib/data/regulatory-figures.ts`.
- **Relecture le 28/12/2026** : CTR des segments Maroc / montant / générique en hausse ; segment Tunisie stable (≥ 5 %) ; sinon revenir au title précédent.

### CRO-001 — CTA assistant dans les articles
- `components/blog/AssistantCTA.tsx`, inséré automatiquement avant la première section des 77 articles (`app/blog/[slug]/page.tsx`), sujet optionnel via `assistantTopic` (frontmatter). Mesuré par `cta_click` (`cta_id=assistant`, `cta_location=article_intro`) puis `assistant_open` — vérifié dans Chrome.
- KPI : `cta_click` → `assistant_first_question` par article/cluster.

### LNK-001 — Universités
- Section « Autres universités pour étudiants étrangers » sur chaque fiche (13 liens, HTML serveur) : 0 page faiblement liée (avant : 11 universités à 2 liens entrants).

### Tests
tsc OK · lint OK · build OK · `seo-check` local **133/133**, 107/107 og:image, 0 page faiblement liée · CTA présent dans 77/77 articles (HTML serveur) · rendu desktop + mobile 390 px sans débordement.

## 2026-11-30 — Sprint 3 Campus France (branche `seo/sprint-3-campus-france`)

### Sources officielles consultées le 30/11/2026
campusfrance.org (procédure Études en France, MAJ 28/09/2026) · Campus France Maroc (calendrier, MAJ 12/11/2026) · Algérie (campagne 2027, MAJ 09/11/2026) · Tunisie (Licence 1, Masters, calendrier) · Sénégal (calendrier 2027-2028, MAJ 01/10/2026) · Cameroun (calendriers 2027-2028) · Liban (procédures, MAJ 30/09/2026) · Côte d'Ivoire (calendrier 2027 non publié) · bourses.franceausenegal.com (accueil, règlement, FAQ) · campusfrance.org/fr/eiffel (MAJ 02/10/2026) + réglementation Eiffel 2027 (PDF, MAJ septembre 2026) · service-public F2231. Inaccessibles : mesr.gouv.sn (compte suspendu), boursesetrangeres.campusen.sn (page vide) → aucun chiffre publié pour la bourse étrangère sénégalaise.

### CNT-001 — Calendrier Campus France 2026-2027 (nouveau)
- `lib/data/campus-france-calendar.ts` : source unique (dates par pays, sources, date de relevé).
- `/blog/campus-france-calendrier-2026-2027` : tableau généré depuis la source unique, étapes, DAP / hors DAP, que faire après une date limite, FAQ (FAQPage), sources. Cible : « campus france date limite 2026 », « délai », « démarche campus france 2026 » (pos. 9-10 dans l'audit).
- Encadré « Dates limites — rentrée de septembre 2027 » (`CampusFranceDeadlines`) ajouté aux 5 guides Campus France pays et aux 6 pages `/pays/*` (ajout seul, aucun texte existant modifié).

### BUG — Outil `/calendrier`
- **Avant** : étapes calculées à rebours (« Ouvrir le dossier Campus France » 6 mois avant la rentrée = **mars 2027**, après toutes les dates limites ; pays « non CEF » traités comme hors procédure). FAQ JSON-LD de la page : « en mars pour un départ en septembre ».
- **Après** : étapes ancrées sur les dates officielles par pays (sept. 2027) ou sur la règle nationale signalée « indicative » ; rentrées proposées : sept. 2027 et sept. 2028 (les rentrées passées ou closes sont retirées) ; FAQ et métadonnées corrigées ; contraste du sous-titre relevé (0,3 → 0,65).

### Chiffres corrigés (sources officielles)
- **Bourses Sénégal** (`/blog/bourses-etudiants-senegalais-france-2026`, 2e page du site) : « BGF environ 700 €/mois » → Programme France-Sénégal **≈ 900 €/mois** (master, règlement officiel) + calendrier 2027 (15/12/2026 → 29/01/2027 12h GMT) ; « bourse de l'État sénégalais (CROUS-S) 250 000–350 000 FCFA/an » (sans source) → « aucun barème officiel publié au 30/11/2026 », demande sur boursesetrangeres.campusen.sn ; title/meta alignés sur « bourse étrangère sénégal 2026 2027 ». **Avant** : title « Bourses étudiants sénégalais en France : guide complet 2026 », 177 clics / 28 j.
- **Eiffel** : « 1 181 €/mois master, ~1 400 € doctorat » → **1 200 € / 2 000 €** depuis janvier 2026 (réglementation 2027) dans les guides Sénégal, Tunisie, Liban et la FAQ budget.
- **Frais Campus France Tunisie** : « 230 TND » → **400 TND** (page officielle) ; chiffre déplacé de `PENDING_FIGURES` vers `REGULATORY_FIGURES` (l'API de contenu de l'app renvoie désormais `verified`).

### Tests
tsc OK · lint OK · build OK · `seo-check` local **134/134** (nouvel article inclus), 108/108 og:image, 0 page faiblement liée · encadrés présents dans le HTML serveur des 11 pages · outil /calendrier testé (Maroc, Tunisie, Sénégal, Côte d'Ivoire, autre/2028, rentrée passée) et dans Chrome (mobile) · rendu desktop + mobile.

### À relire
- **16/12/2026** : mettre à jour l'article et l'encadré après la clôture DAP (passer en « clôturé », garder les dates hors DAP) ; revérifier un éventuel report.
- **Côte d'Ivoire** : publier les dates dès parution.
- **28/12/2026** : CTR de la page bourses Sénégal (title modifié) et impressions de l'article calendrier.
- Montants « BGF » des autres pays (Tunisie, Liban : « 700 à 800 €/mois ») non vérifiés → backlog CNT-003.

### 2026-11-30 — Sprint 3 en production (PR #6, commit 4cb0a7a)
`seo-check` production : 134/134, 108/108 og:image, 0 page faiblement liée ; 11/11 encadrés ; anciens chiffres absents. GSC : indexation demandée pour `/blog/campus-france-calendrier-2026-2027` (inconnue de Google) et la page bourses Sénégal mise à jour.

## 2026-12-01 — Sprint 4 Assistant & GEO (branche `seo/sprint-4-assistant-geo`)

### Diagnostic de l'assistant (Supabase, lecture seule, agrégats)
- 143 questions site, **63 replis (44 %)**. Repli = similarité du meilleur extrait < 0,6 (`RELEVANCE_THRESHOLD`).
- Répartition des replis : 34 entre 0,50 et 0,59 ; 21 sous 0,50 (hors sujet, salutations, définitions courtes) ; 7 à 0,00, tous le 24/07/2026 (panne ponctuelle au lancement, jamais revue).
- Dans la tranche 0,50-0,59, environ la moitié des replis avaient l'extrait exact : « Quel est le montant du compte bloqué en 2026 ? » (0,567, 1re suggestion de l'assistant !) → FAQ « Quel est le montant exact… » ; « C'est quoi la CVEC ? » (0,579) ; la même question en arabe (0,523). Quelques faux positifs (bourse Québec 0,594, formation gratuite Djibouti 0,556).
- **Base de connaissances non synchronisée** (`generate-embeddings --dry-run`) : 76 extraits à (ré)indexer sur 11 pages, dont les corrections des sprints 2-3, le calendrier Campus France (14) et le guide « 17 ans » (15, jamais indexé). L'assistant répond donc encore avec les anciens chiffres. Synchronisation refusée par le garde-fou de Claude Code (écriture en production) → à lancer par le fondateur.

### Changements
- `ASSISTANT_RELEVANCE_THRESHOLD` (bornes 0,5-0,75, **défaut 0,6 inchangé**) : le seuil est un garde-fou structurel (« ne jamais inventer un chiffre ») qui ne doit pas être affaibli sans validation ; la décision (recommandation : 0,55, le modèle gardant la règle « réponds uniquement à partir des extraits ») revient au fondateur.
- **Chiffres arbitrés et vérifiés** (`PENDING_FIGURES` vidé) :
  - Frais Campus France Maroc : **1 900 MAD** (maroc.campusfrance.org, un paiement pour 10/2026-09/2027) — remplace « ≈ 1 900 à 2 200 MAD, en cours de vérification » (guides Campus France Maroc, visa Maroc, tableaux Tunisie et Côte d'Ivoire, FAQ visa).
  - TCF Tout public au Maroc : **1 900 MAD** à l'Institut français de Casablanca et de Rabat — remplace « 750-850 MAD + 200-300 MAD » (guide TCF Maroc, calendrier TCF Maroc) ; autres villes non vérifiées, signalé.
  - Bourses du gouvernement français Tunisie et Liban : « 700 à 800 €/mois » retiré (aucun montant publié sur les pages officielles consultées) → renvoi au catalogue Campus Bourses / Campus France Liban.
- **Image OG `/checklist`** : runtime edge → génération statique au build (téléchargeait les emojis depuis un CDN à chaque requête : 3,2 s et échecs intermittents ; avertissement de build supprimé).
- **CI** `.github/workflows/quality.yml` : lint, typecheck, build sans secrets, `seo:check` sur toutes les URL ; scripts `npm run seo:check` et `npm run typecheck`.

### Tests
tsc OK · lint OK · build OK · **simulation CI** (copie propre sans `.env.local`, valeurs publiques factices) : lint, typecheck, build, `seo:check` **134/134**, 108/108 og:image · seuil : parsing testé (défaut, bornes, valeurs invalides).
**CI GitHub (PR #7, 1re exécution réelle)** : verte en 2 min 51 (lint, types, build, contrôle SEO de toutes les URL). Avertissement « Node.js 20 deprecated » sur `actions/*@v4` : sans effet (déjà exécutées sous Node 24) ; montée en v7 non faite sans vérification de compatibilité.
Production avant fusion (sprint 3) : `seo-check` 134/134, 200×134, 108/108 og:image, 0 page faiblement liée.

### Audit de la synchronisation de l'assistant (avant autorisation)
Revue de `scripts/generate-embeddings.mjs` et de la base (`content_chunks`, lecture seule) :
- Écritures : upsert des extraits modifiés (par id), insertion des nouveaux, **suppression des extraits disparus seulement après** l'écriture des remplacements. Aucune autre table touchée, aucun trigger ni clé étrangère sur `content_chunks`, aucune page orpheline en base (105 pages en base, toutes présentes dans `content/`).
- **Impact sur l'application mobile** (`~/Desktop/dalili-app`, lecture seule) : même projet Supabase `dalili.web` ; l'app n'a pas d'assistant propre, elle appelle `dalili.study/api/v1/assistant` (même `lib/assistant/answer.ts`, même `content_chunks`, même seuil). La synchronisation met donc à jour les réponses du site **et** de l'app ; aucun schéma ni contrat d'API modifié.
- **Bug corrigé — appariement par titre seul** : l'identité réelle d'un extrait est (page, type, titre) — index unique `idx_content_chunks_identity (slug, source_type, heading)`, absent de `pg_constraint`, repéré via la documentation de l'app puis vérifié en base. Le script appariait par titre seul : quand une section et une question FAQ portent le même titre (cas réel : « Que veut dire « apostillé » ? », page apostille), l'ancienne question FAQ restait en base indéfiniment, et une mise à jour pouvait réutiliser la ligne FAQ pour la section et heurter l'index unique en cours d'exécution. Appariement par (type, titre) dans `scripts/lib/embeddings-sync.mjs`, doublons d'identité sur une page écartés avec avertissement, testé.
- **Bug corrigé — page jamais resynchronisée** : `Université Côte d'Azur` (nom entre guillemets doubles à cause de l'apostrophe) était ignorée par le script depuis le 27/09/2026 ; l'assistant citait encore la section « Frais d'inscription et coûts 2025-2026 ». 29/29 villes et universités sont maintenant lues.
- Dry-run détaillé (titre par titre) : **2 111 extraits inchangés, 82 à (ré)indexer (46 mises à jour, 36 insertions), 8 suppressions** sur 15 pages ; 2 165 lignes aujourd'hui → 2 193 après. Écart avec le chiffre précédent (76) : contenus du sprint 4 + les deux bugs ci-dessus.
- **Restauration** : le projet Supabase est en plan Free (pas de sauvegarde quotidienne ni de PITR — documentation Supabase). Ajouts : sauvegarde automatique avant la première écriture (version antérieure de chaque ligne modifiée ou supprimée + ids insérés, ids générés côté client), `npm run embeddings:backup -- export` (instantané complet, lecture seule) et `restore --from=<fichier>` (**simulation par défaut**, `--apply` pour écrire ; refuse un fichier pris sur un autre projet). Fichiers dans `.seo-private/embeddings-backups/` (ignoré par Git, contenu public uniquement).
- Instantané complet pris le 01/12/2026 : 2 165 lignes, 105 pages, 2 165 ids uniques, vecteurs de 1 024 dimensions, 29,9 Mo ; restauration simulée : 2 165 lignes réécrites, 0 suppression (cohérent). L'écriture de la restauration n'a pas été exécutée (écriture en production).
- Tests : `npm test` (9 tests : appariement, doublons, ids jamais réutilisés, plans de restauration), ajoutés à la CI.

### Seuil de l'assistant
**Maintenu à 0,60** (décision du fondateur, 01/12/2026) jusqu'au benchmark comparatif 0,55 / 0,60, à faire **après** la synchronisation (sinon on mesure une base périmée) → PRD-001b.

### À faire (fondateur)
1. Pousser la branche (commit documentation + sécurisation de la synchronisation), fusionner la PR #7.
2. Autoriser la synchronisation : `npm run generate-embeddings` (sauvegarde automatique avant écriture ; annulation par `npm run embeddings:backup -- restore --from=<fichier> --apply`).

### Préparé pour le sprint 5 (GEO-001)
Pages du top 20 sans encadré « Points clés » : médecine guide complet (218 clics, 6 sessions IA), calendrier TCF Maroc (91), étudier depuis la Tunisie (63, fusion prévue), Campus France Algérie (52), stage (43), étudier depuis le Cameroun (38, fusion prévue). Chaque encadré ne doit citer que des chiffres vérifiés.

## 2026-12-01 — Écosystème site + application (branche `docs/ecosysteme-site-app`)
Analyse en lecture seule de l'app (`~/Desktop/dalili-app`), aucun fichier de l'app modifié. Résultat : `ECOSYSTEM-WEB-APP.md`.
- Le site est la source de contenu, le cerveau IA et le serveur de l'app ; base Supabase commune ; migrations de la base dans le dépôt de l'app.
- Sprints 1 à 4 relus : aucun contrat cassé (sprint 3 Tunisie et sprint 4 Maroc : chiffres `pending` → `verified`, gérés par l'app ; dates de rentrée de `/calendrier` non exposées à l'app).
- **Trouvé** : étape `campus-france` du parcours au 03/02/2027 pour une arrivée au 01/09/2027, après toutes les dates officielles (ECO-002, P0 avant le lancement de l'app) ; instantané hors ligne de l'app du 20/10 ; décision antérieure sur le seuil (`GUIDES-A-ECRIRE.md` §3.4) → recommandation « 0,55 global » retirée ; identifiant de propriété GA4 corrigé dans `CLAUDE.md`.
- Sprints 5+ réorganisés (`SEO-ROADMAP.md`) ; nouveaux éléments ECO-001 à ECO-004 ; PRD-004 rattaché à `GUIDES-A-ECRIRE.md` ; SEO-006 soumis à la check-list app.

## 2026-12-01 — Sprint 4 en production et synchronisation de l'assistant
**Déploiement** : PR #7 fusionnée (commit `cac1c55`, 12h25) ; déploiement Vercel Production `cac1c55` (succès) ; CI « Qualité » verte sur `main` ; `main` local = GitHub = production. `seo-check` production : **134/134**, 200 × 134, 108/108 og:image, 0 page faiblement liée. API de contenu : `pending` vide, `fraisCefMaroc` et `tcfMaroc` = 1 900 MAD sourcés, `fraisCefTunisie` = 400 TND ; `journey.json` les référence en `figure` ; image OG `/checklist` 200 en 1,1 s.

**Avant la synchronisation** (autorisée par le fondateur sous conditions) :
- base cible : `aiyyvgdrtaxvtedcuxnn` (dalili.web), lue dans l'instantané pris avec la même configuration ;
- instantané complet identique à la table à l'octet près : 2 165 lignes, empreintes md5 égales (ids + hash, vecteurs, textes), aucune écriture depuis le 01/11 ; SHA-256 dans `.seo-private/embeddings-backups/SHA256SUMS` ;
- périmètre : dry-run sur `main` déployé **identique** au précédent (diff vide) ; scripts limités à `content_chunks` ; aucun déclencheur, clé étrangère, vue ni publication temps réel sur la table ; seule dépendance : `match_content_chunks` (lecture) ; aucune table de l'app (profils, documents, messages, rendez-vous…) touchée.

**Synchronisation** (`npm run generate-embeddings`, 11h32 UTC) : sauvegarde écrite avant la première écriture (54 lignes antérieures, 36 ids à insérer), 6 lots Voyage, puis suppressions.

**Après** :
- 2 193 extraits (2 165 − 8 + 36), 107 pages ; 82 lignes écrites, 36 insérées ; 0 vecteur invalide, 0 champ vide, 0 doublon d'identité ni de contenu, URL cohérentes avec les pages ;
- idempotence : nouveau dry-run = 0 changement ; restauration simulée = inverse exact (46 réécrites, 8 réinsérées, 36 supprimées → 2 165) ;
- anciens chiffres absents de la base (2 200 MAD, 700-800 €, 230 TND, 1 181 €, 350/750/850 MAD, « coûts 2025-2026 ») ; présents : 1 900 MAD (9 extraits), 400 TND (8), 877,50 € (72), 15/12/2026 (11), 11/12/2026 (4) ;
- références : 5 des 170 lignes du journal `assistant_queries` citent des extraits supprimés (historique, sans clé étrangère, sans effet) ;
- sources : 13 pages en 200 ; 39 ancres sur 53 présentes ; 14 absentes (9 « Points clés », 5 introductions) → PRD-005 ;
- assistant web (`/api/assistant`, même moteur que l'app) : 6 questions sans repli, 3,5 à 7,5 s ; compte bloqué 877,50 € (depuis le 01/08/2026), frais Campus France Maroc 1 900 MAD, TCF Maroc 1 900 MAD (Casablanca, Rabat), DAP Tunisie 11/12/2026, CVEC 105 € (refusée avant à 0,579) ; **défauts** : date limite master Algérie non trouvée (tableau en composant invisible pour l'assistant → PRD-006), « entretiens janvier-mai » repris du guide Tunisie (CNT-005), titre de source périmé (PRD-005) ;
- assistant de l'app (`/api/v1/assistant`) : 401 sans session (protection active) ; même moteur `answerQuestion` ; non testé de bout en bout (compte réel nécessaire) ;
- **12 lignes de test** ajoutées au journal `assistant_queries` (canal `site`, 11:35:42 → 11:36:50 UTC), à exclure des indicateurs ;
- seuil inchangé : 0,60.

**Dérive ancienne repérée** : le script ne compare que titre de section + texte ; quand le titre, la date, la catégorie ou le cluster d'une page changent, les extraits inchangés gardent les anciennes valeurs (47 pages) — le titre périmé est affiché comme source dans le site et l'app → PRD-005 (mise à jour des métadonnées sans recalcul des vecteurs, nouvelle écriture à autoriser).

