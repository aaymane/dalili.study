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
