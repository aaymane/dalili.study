# Validation critique de l'audit SEO/GEO du 30/11/2026

Objet : vérifier les constats de l'audit (classeur `Audit_SEO_GEO_dalili.study_2026-11-30.xlsx` + rapport stratégique) contre le code, la production et les outils, **avant** toute modification.
Vérifications faites le 30/11/2026 (soir) par Claude Code. Les données brutes restent dans `/.seo-private/` (ignoré par Git).

Légende : ✅ confirmé · ⚠️ confirmé mais à nuancer · ❌ infirmé ou corrigé · 🔎 non vérifiable aujourd'hui.

## 1. Constats techniques

| # | Constat de l'audit | Statut | Preuve de la re-vérification | Cause exacte dans le code |
|---|---|---|---|---|
| T1 | `/blog/*/opengraph-image` répond 500 | ✅ | `curl` prod : 4/4 articles testés → 500 (1 986 o). Reproduit en local. | `app/blog/[slug]/opengraph-image.tsx` l. ~55 : `linear-gradient(rgba(...) 1px, transparent 1px)` **sans direction**. Le parseur CSS de Satori (`next/og`) lève « Missing comma before color stops ». Ce n'est **ni la police, ni le runtime, ni les titres longs** (hypothèses de l'audit). Correctif validé en test isolé : `linear-gradient(180deg, …)` → PNG 25 Ko. |
| T1b | *(nouveau)* Image OG par défaut cassée | ❌→ pire que l'audit | `https://dalili.study/og-image.jpg` → **404**. Le fichier n'a jamais existé dans Git. | Référencé dans `app/layout.tsx` + 17 pages (`pays/*`, `villes`, `universites`, `simulateur`, `calendrier`, `comparer`, `stats`, `a-propos`, `partenaires`, `assistant`, `blog`). **Aucune page du site n'a d'aperçu de partage valide** (articles = 500, autres = 404). Seule `/checklist` (route edge dédiée) fonctionne. |
| T1c | *(nouveau)* Logo éditeur JSON-LD cassé | nouveau | `https://dalili.study/logo.png` → 404 | `app/blog/[slug]/page.tsx` l. 110 : `publisher.logo = /logo.png` (inexistant) sur 77 articles. |
| T2 | Hub `/pays` en 404 | ✅ | `curl` → 404 | Pas de `app/pays/page.tsx` ; les 6 piliers existent en pages statiques. Données pays déjà centralisées dans `lib/content/api.ts › buildCountries()` (réutilisables). |
| T3 | Canonical des pages légales → accueil | ✅ | HTML prod `/mentions-legales` : `canonical=https://dalili.study`, `og:url` idem | `app/layout.tsx` : `alternates.canonical: SITE_URL` hérité par toute page qui ne le surcharge pas (seules `mentions-legales` et `confidentialite` sont concernées). |
| T4 | JSON-LD WebSite/Organization dupliqué sur l'accueil | ✅ | Accueil : 2× WebSite, 2× Organization | `app/layout.tsx` (global) + `app/page.tsx` l. 32/46. Les autres pages n'ont que des Organization **imbriquées** (author/publisher) : légitimes, mais sans `@id` commun. |
| T4b | *(nouveau)* SearchAction vers `/blog?q=` | nouveau | `SearchableBlogGrid` ne lit pas `?q=` | Cible non fonctionnelle ; de plus Google a retiré la « sitelinks search box » (nov. 2024). À supprimer. |
| T5 | 123 titles > 60 caractères | ⚠️ | 74/77 articles > 60 car. avec « \| Dalili Blog » ; **69/77 encore > 60 avec « \| Dalili »** ; 29 titres dépassent 60 car. à eux seuls | Le suffixe (`app/blog/layout.tsx`) n'explique que 5 cas. Google tronque au pixel (~580 px), pas à 60 car., et réécrit souvent les titles. → On réécrit **par données de CTR**, pas par règle de longueur. |
| T6 | Pages « Explorée, non indexée » (34) | ⚠️ cause précisée | Villes : 1 lien entrant (le hub) ; universités : 2-3 ; pays : 0-3 | (a) Pas de maillage contextuel villes↔universités↔articles ; (b) `app/blog/layout.tsx` charge `Navbar` et `Footer` en `ssr:false` et le footer global ne contient que 4 liens (checklist, partenaires, légales) : **aucun lien de structure (pays, villes, outils) dans le HTML serveur des 77 articles** ; (c) hub `/villes` lui-même non indexé (H1 « OÙ ÉTUDIER ? », 392 mots). La qualité/duplication de gabarit reste un facteur possible (non prouvé). |
| T7 | Sitemap 130 URL, robots OK | ✅ + nuance | `app/sitemap.ts` sert 130 URL ; `public/robots.txt` et `public/sitemap.xml` **obsolètes** (pointent vers `dalili-waitlist.vercel.app`, 1 URL) mais masqués par les routes `app/` | `lastModified: now` pour toutes les pages non-blog → lastmod = date du dernier déploiement (9/11) : signal non fiable que Google finit par ignorer. |
| T8 | LCP mobile accueil 5,7 s (labo) | 🔎 + piste | Non re-mesuré (quota PSI). | Piste nouvelle : **conteneur GTM-WTNNC952 vide** (aucune balise, ~335 Ko non compressés) chargé sur toutes les pages en plus de GA4 direct. |
| T9 | Robots IA autorisés | ✅ | `robots.txt` prod : `Disallow: /admin, /api/` seulement | `app/robots.ts`. Aucune distinction entraînement/recherche : décision à prendre (cf. GEO-STRATEGY). |
| T10 | `llms.txt` absent | ✅ | 404 | Optionnel, effet non démontré. Non prioritaire. |

## 2. Constats Analytics / conversion

| # | Constat | Statut | Re-vérification |
|---|---|---|---|
| A1 | 0 événement clé GA4 | ✅ | Le code n'émet que `assistant_open`, `assistant_question`, `assistant_fallback` (`lib/assistant/track.ts`, **ajoutés le 30/10/2026** seulement). Aucun événement sur inscription, simulateur, calendrier, comparateur, checklist, partenaires. |
| A2 | `form_start` 82 sans soumission | ✅ cause | Mesure améliorée GA4 : `form_submit` ne part pas car les formulaires React font `preventDefault` + `fetch`. |
| A3 | `file_download` = 2 | ✅ cause | `components/checklist/DownloadBtn.tsx` télécharge via un lien `blob:` créé en JS : la mesure améliorée ne le voit pas. |
| A4 | « Impossible de savoir combien de visiteurs deviennent utilisateurs » | ❌ partiellement | La base Supabase le sait (agrégats lus en lecture seule) : **1/9 → 30/11 : 44 inscriptions** (31 formulaire web, 13 simulateur), **75 questions assistant sur le site**, 1 lead partenaire (nov.). Calendrier : 0 lead depuis juillet ; comparateur : 0 depuis juin. ≈ 0,8 % des 5 215 sessions GA4 → lead. |
| A5 | *(nouveau)* Qualité de l'assistant | nouveau | Part des questions site en *fallback* : juil. 41 %, août 63 %, sept. 42 %, oct. 44 %, nov. 21 %. Frein direct à l'activation. |
| A6 | Doublons GA4 via GTM | ❌ | Conteneur GTM vide (`gtm.js` public analysé) → pas de doublon, mais poids inutile. |
| A7 | 83 sessions « AI Assistant » | ⚠️ réconcilié | Les 83 = exactement les lignes de support `ai-assistant` (gemini.google.com 46 + chatgpt.com 18 + claude.ai 8 + perplexity.ai 7 + gemini 3 + copilot.com 1). 13 sessions IA supplémentaires ont un support `(not set)` (gemini 6, perplexity 5, copilot 2) et tombent hors du canal. **Total IA réel ≈ 96 sessions / 90 j** (1,8 %). Suivre par source, pas seulement par canal. |
| A8 | Trafic non humain (US, CN, SG, JP) | ⚠️ | Faible engagement ≠ preuve de robots. À **segmenter** (comparaison), pas à exclure. |
| A9 | *(nouveau)* Consentement | nouveau | Aucun bandeau ni Consent Mode : GA4 et GTM se chargent sans consentement. Risque CNIL à arbitrer ; un bandeau fera baisser les sessions mesurées (rupture de série à documenter). |
| A10 | *(nouveau)* Collecte auto de données utilisateur | 🔎 | La config publique du tag GA4 contient `autoEmailEnabled`/`isAutoCollectPiiEnabledFlag`. À vérifier dans GA4 › Admin › Collecte de données (interface non chargée lors de la vérification). Si activé : le désactiver (règle « aucune donnée personnelle vers GA »). |

## 3. Constats SEO de performance (GSC)

| # | Constat | Statut | Re-vérification |
|---|---|---|---|
| S1 | 849 clics / 28 j, 84 k impressions | ✅ | Cohérent avec l'onglet 1 (exports du 30/11). |
| S2 | Baisse CTR 2 % → 1 % | ⚠️ multi-causes | Mix navigationnel « campus france + pays » **mesuré** ; effet Aperçus IA / AI Mode **plausible mais non prouvé** ; saisonnalité **inconnue** (site lancé en juin). |
| S3 | Page compte bloqué en baisse | ✅ précisé | GSC 28 j vs 28 j préc. : clics 77 vs 143 (−46 %), impressions 4,46 k vs 5,66 k (−21 %), CTR 2,5 % → 1,7 %, position 3,9 → 4,2. « compte bloqué france » : pos 1,5, **CTR 1,9 %** (157 impr.). Le title/H1 cible « France Tunisie » alors que la requête générique vise tous les pays. Seul CTA : « Rejoindre la waitlist » à 84 % de la hauteur de page ; aucun lien vers l'assistant. |
| S4 | Cannibalisation (25 requêtes) | ⚠️ | 3 groupes réellement nuisibles (compte bloqué vs Tunisie, médecine, CVEC). « campus france » sur 3 pages pays = normal. Requêtes « oui », « نعم » = relances conversationnelles, pas de la cannibalisation. |
| S5 | Mapping requêtes/pages | ⚠️ limite | Approfondi pour 40 pages seulement ; les 92 autres via données page. |
| S6 | Backlinks : 20 liens GSC vs 267 domaines Semrush | ⚠️ | GSC = échantillon, pas la totalité ; Semrush = estimation. Pas de désaveu sans preuve d'achat. |

## 4. Ce qui n'a pas pu être vérifié (honnêteté)
- PageSpeed / CrUX : non relancés (quota). LCP accueil à re-mesurer avant de travailler dessus.
- GA4 Admin (événements clés, collecte de données) : interface bloquée sur « Chargement… » ; constats tirés des exports + de la config publique du tag.
- Semrush, ChatGPT, Perplexity, Copilot, Bing Webmaster Tools : non consultés dans cette session.
- Visibilité IA : le benchmark de 30 requêtes du 30/11 reste biaisé (Chrome connecté). À rejouer en navigation privée.
