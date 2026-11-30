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
