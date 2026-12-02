# Backlog SEO / GEO / Growth — Dalili

Mis à jour : 01/12/2026. **Sprint 5 fait** (ECO-001, ECO-002, CNT-005, PRD-005, PRD-006, PRD-001b volet recherche, GEO-001b, outil `check-claims`) — détail dans `SEO-CHANGELOG.md`. **Sprint 1 livré en production le 30/11/2026** ; sprint 2 en production (CRO-001, SEO-005 compte bloqué, LNK-001 universités) ; sprint 3 Campus France en production ; sprint 4 fait (QA-001 en CI, CNT-003, CNT-004, diagnostic assistant PRD-001, synchronisation sécurisée avec sauvegarde/restauration) (SEO-001 à SEO-004, TRK-001, PERF-001, QA-001) — détail dans `SEO-CHANGELOG.md`. Écosystème site + app : `ECOSYSTEM-WEB-APP.md` (règles d'impact §6). Analyse des refus de l'assistant : `docs/GUIDES-A-ECRIRE.md` (référence unique). Priorités : **P0** corrections critiques · **P1** fort impact · **P2** développement stratégique · **P3** expérimentations.
Notation : Impact / Effort / Confiance sur 5. Score = I × C × (6 − E). Preuves détaillées : `SEO-AUDIT-VALIDATION.md`.

## Top 15 — meilleur rapport impact / effort

| Rang | ID | Action | P | I | E | C | Score | Sprint |
|---|---|---|---|---|---|---|---|---|
| 1 | SEO-001 | Corriger l'image OG des articles (dégradé Satori) + image OG par défaut + logo PNG | P0 | 4 | 1 | 5 | 100 | S1 |
| 2 | TRK-001 | Événements de conversion GA4 (lead, activation, outils) via `lib/analytics.ts` | P0 | 5 | 2 | 5 | 100 | S1 |
| 3 | SEO-002 | Entité unique : 1 Organization + 1 WebSite avec `@id`, références par `@id`, suppression SearchAction | P0 | 3 | 1 | 5 | 75 | S1 |
| 4 | SEO-003 | Canonical : supprimer le canonical global hérité (pages légales) | P0 | 2 | 1 | 5 | 50 | S1 |
| 5 | SEO-004 | Hub `/pays` + footer serveur avec liens de structure (pays, villes, universités, outils, FAQ) | P0 | 4 | 2 | 4 | 64 | S1 |
| 6 | PERF-001 | Retirer le conteneur GTM vide (≈ 335 Ko JS) — *décision fondateur* | P1 | 3 | 1 | 4 | 60 | S1 (si validé) |
| 7 | QA-001 | Script `scripts/seo-check.mjs` : statut, canonical, og:image, H1, JSON-LD, sitemap (local ou prod) | P1 | 3 | 2 | 5 | 60 | S1 |
| 8 | CRO-001 | CTA contextuel vers l'assistant après l'intro des articles (composant MDX unique) + suivi `cta_click` | P1 | 5 | 2 | 4 | 80 | S2 (après 1-2 semaines de référence) |
| 9 | SEO-005 | Titles/metas pilotés par le CTR : compte bloqué, Campus France SN/MA/TN/DZ (sous-intentions), carte vitale | P1 | 4 | 2 | 3 | 48 | S2 |
| 10 | CNT-001 | Fraîcheur 2026-2027 : bourse Sénégal, calendrier Campus France, TCF 2027 (chiffres vérifiés sur sources officielles) | P1 | 4 | 3 | 4 | 48 | S2 |
| 11 | LNK-001 | Maillage généré par les données : ville ↔ universités ↔ articles du cluster (via `lib/cities.ts`, `lib/universities.ts`) | P1 | 4 | 3 | 4 | 48 | S2-S3 |
| 12 | PRD-001 | Réduire le taux de repli de l'assistant (44 %) : diagnostic fait, synchronisation sécurisée (sprint 4) → synchroniser, puis benchmark 0,55 / 0,60 (PRD-001b) avant toute décision ; **seuil maintenu à 0,60** | P1 | 4 | 1 | 5 | 100 | fondateur |
| 13 | GEO-001 | Encadrés « réponse courte » (40-60 mots, chiffre + source + date) et tableaux HTML sur les 20 pages à trafic IA/AIO | P2 | 4 | 3 | 3 | 36 | S3 |
| 14 | SEO-006 | Fusions ciblées + 301 sur cannibalisations **mesurées** (compte bloqué/Tunisie, médecine admission, CVEC) — **avec la check-list app** (`ECOSYSTEM-WEB-APP.md` §6 : slugs du parcours, API, assistant) | P2 | 3 | 3 | 3 | 27 | S6 |
| 15 | LEG-001 | Consent Mode v2 + bandeau (CNIL) — *décision fondateur* | P1 | 3 | 2 | 4 | 48 | S2 |

## Sprint 1 — détail des tâches (proposé, en attente de validation)

### SEO-001 — Images de partage
- **Problème** : articles → 500 ; autres pages → 404 (`/og-image.jpg` inexistant) ; `publisher.logo` → 404.
- **Preuve** : `curl` prod 30/11 ; reproduction locale ; test isolé du correctif (PNG 25 Ko).
- **URL** : 77 articles + ~20 pages. **Fichiers** : `app/blog/[slug]/opengraph-image.tsx` (1 ligne), `public/og-image.png` + `public/logo.png` (générés une fois à partir du logo SVG / du gabarit OG existant), constante `DEFAULT_OG_IMAGE` dans un nouveau `lib/seo.ts` qui remplace les 18 occurrences codées en dur.
- **Risques** : faibles (aucune URL ne change). **Rollback** : revert du commit.
- **Acceptation** : 100 % des og:image du sitemap en 200 `image/png` ; débogueur de partage Facebook/LinkedIn OK sur 3 URL ; GSC « Valider la correction » sur le motif 5xx.
- **KPI** : erreurs 5xx GSC = 0 ; sessions Organic Social / Referral (WhatsApp, Facebook).

### TRK-001 — Mesure des conversions
- **Problème** : 0 événement clé ; inscriptions et outils invisibles dans GA4.
- **Fichiers** : `lib/analytics.ts` (nouveau, absorbe `lib/assistant/track.ts`), 8 composants listés dans `ANALYTICS-TRACKING.md`.
- **Dépendances** : déclaration des événements clés dans GA4 Admin (action fondateur ou autorisation explicite).
- **Risques** : double comptage (évité : émission après succès serveur, un seul point d'émission) ; fuite de PII (évitée : paramètres typés sans champ libre).
- **Tests** : DebugView, test négatif (erreur API), inspection réseau `collect`.
- **KPI** : événements clés / semaine ; taux de conversion organique ; conversion par cluster.

### SEO-002 — Entité et données structurées
- **Fichiers** : `app/layout.tsx` (Organization enrichie : `@id`, logo PNG, `sameAs` **vérifiés uniquement**), `app/page.tsx` (suppression des doublons), `app/blog/[slug]/page.tsx`, `app/villes/[slug]/page.tsx`, `app/universites/[slug]/page.tsx`, outils (`author/publisher: { '@id': … }`).
- **Acceptation** : Rich Results Test et validateur Schema.org sans erreur ; 1 seul nœud Organization/WebSite par page.

### SEO-003 — Canonical
- **Fichier** : `app/layout.tsx` (retirer `alternates.canonical` et `openGraph.url` globaux) ; vérifier que toutes les pages indexables déclarent le leur (c'est le cas au 30/11).
- **Acceptation** : `seo-check` = 0 canonical non auto-référent sur les pages indexables.

### SEO-004 — Hub `/pays` et liens de structure
- **Fichiers** : `app/pays/page.tsx` (nouveau, Server Component, données de `lib/content/api.ts`), `components/Footer.jsx` (colonnes Pays / Villes & universités / Outils / Guides), `app/blog/layout.tsx` (supprimer le `Navbar` en double et le `ssr:false` du footer), `app/sitemap.ts` (+ `/pays`).
- **Risques** : rendu visuel du footer (vérification mobile + desktop dans Chrome) ; hydratation.
- **Acceptation** : `/pays` 200, indexable, dans le sitemap ; liens pays présents dans le HTML serveur des articles ; aucun doublon de navigation.
- **KPI** : liens internes entrants des 6 piliers ; indexation `/pays/*`, `/villes` (GSC, 4-8 semaines).

### PERF-001 — GTM vide (si validé)
- **Fichier** : `app/layout.tsx` (retirer `<GoogleTagManager>` et l'iframe noscript).
- **Acceptation** : plus de requête `gtm.js` ; GA4 toujours actif (Temps réel).

### QA-001 — Contrôle SEO automatisé
- **Fichier** : `scripts/seo-check.mjs` + script npm `seo:check`. Lit le sitemap d'une base URL, contrôle statut, canonical, og:image (HEAD), H1 unique, JSON-LD parsable, nombre d'Organization. Sortie non nulle en cas de régression.
- **Suite** : intégration GitHub Actions sur les déploiements de préproduction Vercel (sprint 3).

### Hygiène (inclus, risque nul)
- Supprimer `public/robots.txt` et `public/sitemap.xml` (obsolètes, masqués par `app/`).
- `app/sitemap.ts` : ne plus déclarer `lastModified: now` pour les pages sans date fiable.

## Backlog P1-P3 (après sprint 1)
| ID | Action | P | Sprint |
|---|---|---|---|
| CRO-002 | `/checklist` : bouton au-dessus de la ligne de flottaison sur mobile, mesure (11 % d'engagement) | P1 | S2 |
| CNT-002 | Hub `/villes` : H1 descriptif, tableau comparatif coût/loyer/CROUS servi en HTML | P1 | S2 |
| BUG-001 | Vérifier les parcours calendrier (0 lead depuis juillet) et comparateur (0 depuis juin) sur un environnement de test **sans écrire en production** | P1 | S2 |
| GEO-002 | Auteurs réels + page À propos (méthode de vérification, fondateurs) | P2 | S3 |
| GEO-003 | Benchmark IA mensuel (30 requêtes, navigation privée) + suivi des sources IA dans GA4 | P2 | S2 |
| DATA-001 | `/stats` → baromètre trimestriel (questions agrégées par pays, coûts) | P2 | S4+ |
| PRD-002 | Comparateur comptes bloqués / AVI (données sourcées, neutre) | P2 | S4+ |
| PRD-003 | Calendrier Campus France par pays (refonte de `/calendrier` en pages pays) | P2 | S3 |
| AUTH-001 | Programme partenaires (associations étudiantes, Instituts français, universités) | P2 | continu |
| CNT-002b | Mise à jour post-clôture DAP (16/12/2026) + dates Côte d'Ivoire dès publication | P1 | S4 |
| CNT-003 | Vérifier les montants « BGF » des guides Tunisie et Liban (700-800 €/mois, sans source officielle) — **fait (sprint 4)** | P1 | S4 |
| CNT-004 | Arbitrer les chiffres en attente : TCF Maroc, frais Campus France Maroc (`PENDING_FIGURES`) — **fait (sprint 4)** | P1 | S4 |
| INTL-001 | Pilote arabe sur 3 piliers (`/ar/`, hreflang) | P3 | S6+ |
| AUTO-001 | Rapports automatisés Search Console API / GA4 Data API (accès en lecture, à valider) | P3 | S4 |
| PRD-004 | Questions de définition et mots courts (« CEF », « apostille ») : reprendre `docs/GUIDES-A-ECRIRE.md` §2.6 et §3.1 (lexique indexé, recherche hybride `tsvector` par le circuit de migration de l'app) — pas de chantier parallèle | P2 | S6 |
| GEO-001b | ✅ fait (S5) — Encadrés « Points clés » sourcés sur les 6 pages du top 20 qui n'en ont pas (médecine en priorité) | P1 | S5 |
| PRD-001b | 🟡 volet recherche fait (S5), volet génération en attente de `ANTHROPIC_API_KEY` en local — Benchmark du seuil de l'assistant après synchronisation, **3 variantes** : 0,60 (actuel) · 0,55 global · 0,55 confirmé par le plein texte (`docs/GUIDES-A-ECRIRE.md` §3.4, simulable en lecture seule). Jeu de questions écrit (aucune question d'utilisateur), avec et sans contexte pays (site / app) : taux de réponse, source citée juste, faux positifs | P1 | S5 |
| PRD-005 | ✅ fait (S5, synchronisé le 01/12) — Base de l'assistant : synchroniser aussi les métadonnées des extraits inchangés (titre, date, catégorie, cluster ; 47 pages en dérive, titre périmé affiché comme source) sans recalculer les vecteurs, et corriger les liens des « Points clés » et introductions (14 ancres absentes sur 53) — dry-run puis autorisation | P1 | S5 |
| PRD-006 | ✅ fait (S5, synchronisé le 01/12) — Données affichées par des composants (tableau `CampusFranceCalendar`, encadrés `CampusFranceDeadlines`) invisibles pour l'assistant : la date limite master Algérie (22/12/2026) n'est pas trouvée → extrait texte généré depuis `lib/data/campus-france-calendar.ts` | P1 | S5 |
| CNT-005 | ✅ fait (S5) — Guide Campus France Tunisie : encadré « Points clés » (« entretiens janvier-mai », « octobre-décembre pour janvier ») et FAQ (« la plateforme ouvre en fin d'année ») contraires au calendrier officiel (entretien au plus tard le 15/03/2027, ouverture le 01/10/2026) | P1 | S5 |
| ECO-001 | ✅ fait (S5) — Test de contrat de l'API de contenu (`/api/content/v1/*`) dans la CI : forme des JSON lus par l'app (`dalili-app/src/data/content.ts`), clés de chiffres jamais supprimées, slugs du parcours existants | P1 | S5 |
| ECO-002 | ✅ fait (S5) — Parcours de l'app : l'étape `campus-france` tombe au 03/02/2027 pour une arrivée au 01/09/2027 (`offsetDays: -210`), après toutes les dates officielles → décalage aligné sur la DAP et dates officielles par pays ajoutées au parcours (ajout de champ, sans casser la forme), depuis `lib/data/campus-france-calendar.ts` | P0 avant lancement app | S5 |
| CNT-009 | ✅ fait (suivi S5) — Mêmes erreurs dans d'autres pages : ancienne adresse Campus France Alger et « environ 85 € » (guide visa Algérie, témoignages, page pays Algérie), « commence 5 à 6 mois avant » (Côte d'Ivoire) ; à synchroniser après fusion | P1 | S5 |
| PERF-002 | Images OG des articles générées à la demande : jusqu'à 6,2 s en production (`budget-etudiant-senegalais-france-2026`, 01/12/2026) et échecs ponctuels du contrôle SEO local sous charge → génération statique au build (comme `/checklist` au sprint 4) | P2 | S6 |
| PERF-003 | ✅ fait (S6, `seo/sprint-6-qualite`) : 48 PNG → WebP (83 → 4,7 Mo), redirections `.png` → `.webp`, `sizes` 900 px ; 5 PNG non référencés à trancher — Miniatures d'articles en PNG brut : 53 fichiers, 92 Mo dans `public/images/blog` (≈ 1,8 Mo chacun, dont 4 « ChatGPT Image… » référencés nulle part) → WebP 1600×900 comme les 5 miniatures du 01/12/2026 ; la couverture déclare `sizes="…780px"` mais s'affiche à 898 px sur un écran de 1440 px (image légèrement agrandie) | P2 | S6 |
| PERF-004 | ✅ fait (suivi S5, branche `seo/sprint-5-polices`) — Polices Google (`Montserrat`, `Bebas_Neue`, `DM_Sans` dans `app/layout.tsx`) téléchargées pendant le build : préproduction Vercel de la PR #11 en échec le 01/12/2026 (`next/font` : réponse de Google Fonts sans URL de fichier attendue), alors que le même commit passe en CI et en local → polices hébergées dans le dépôt (`next/font/local`), build indépendant de Google | P2 | S6 |
| CNT-010 | ✅ fait (S6, commité avec `seo/sprint-6-qualite` : la branche `seo/sprint-6-miniature-calendrier` n'a jamais été créée) ; logo Campus France sur le visuel à trancher — Article `campus-france-calendrier-2026-2027` sans miniature : carte vide dans la grille `/blog` → visuel à fournir | P3 | S6 |
| CNT-011 | ✅ fait (S6) : 320 € (liban.campusfrance.org, 01/12/2026), `fraisCefLiban` ; synchronisation après fusion — Frais CEF Liban « environ 100 à 120 $ » sans source (`campus-france-liban-procedure-2026`, encadré, étape 4 et FAQ), repris tel quel par l'assistant (benchmark F10, 01/12/2026) → montant de liban.campusfrance.org daté, sinon « non publié au JJ/MM/AAAA » ; puis synchronisation | P1 | S6 |
| CNT-012 | ✅ fait (S6) : « au plus tôt 4 mois, au plus tard 2 mois » (service-public F2231, 01/12/2026), + adresse ANEF et validation « gratuite » corrigées dans les FAQ ; reste le rappel `renouvellement` de l'app (`offsetDays: 300`), à décider par le fondateur — Délai de demande du titre de séjour étudiant contradictoire : « 2 mois avant » (`ofii-validation-visa-etudiant-france-guide`), « 2 à 4 mois » (`visa-etudiant-france-tout-savoir-avant-partir`), « 3 à 4 mois » (`titre-sejour-etudiant-france-renouvellement`) ; l'assistant mélange les trois (benchmark P04) → règle officielle (service-public.fr / ANEF) datée, conseil pratique distinct, trois guides alignés | P1 | S6 |
| ECO-005 | Option : champ `thumbnail` (URL absolue) dans `GuideSummary` de l'API de contenu (ajout seulement) pour afficher les visuels dans l'app — décision produit côté app | P3 | — |
| CNT-006 | 🟡 en cours (01/12) : compte bloqué fait (page n° 1, 475 clics/3 mois) et ressources 891,80 €/mois + SMIC 12,51 € corrigés sur tout le site ; reste 30 encadrés, par clics GSC 3 mois : TCF Tunisie (169), faculté de médecine privée (146), bourses Tunisie (125), TCF Sénégal (95), CSS (84), coût médecine (83), Campus France Sénégal (67), carte Vitale (65)… ; plusieurs contiennent des estimations (« ~150-180 TND », « environ une fois par mois ») à vérifier ou retirer — Sources datées des encadrés « Points clés » : 30 encadrés citent une source sans date de relevé (liste : `node scripts/check-claims.mjs`) → revérifier chaque fait à la source, puis dater ; les 14 pages du top 20 d'abord | P1 | S6 |
| CNT-007 | ✅ fait (S6, branche `seo/sprint-6-assistant-contenu`) : TLScontact (Tunis, Sfax) d'après france-visas.gouv.fr, relevé le 01/12/2026 — Prestataire visa en Tunisie : le guide visa Tunisie cite VFS Global, le guide « Étudier depuis la Tunisie » TLScontact → vérifier sur france-visas.gouv.fr et aligner | P1 | S6 |
| CNT-008 | Affirmations sensibles sans source : 2 444 repérées, ~2 100 sans source à proximité (beaucoup d'estimations de budget) → traiter par trafic : villes et universités (loyers, coûts), budget, sécurité sociale | P2 | S6-S8 |
| PRD-001c | ✅ mesuré le 01/12 (65 questions, 0,24 $) : 0,55 = 49 bonnes, 0 refus injustifié, repli 7,7 % contre 47 / 3 / 12,3 % à 0,60, aucune invention ; 0,55 validé par le fondateur et appliqué dans le code (branche `seo/sprint-6-assistant-contenu`) — Benchmark, volet génération (réponses justes, inventions, coût, latence) : `node --env-file=.env.local scripts/assistant-benchmark.mjs` avec `ANTHROPIC_API_KEY` en local, après la synchronisation du sprint 5 ; améliorer la confirmation plein texte (V12 refusé à tort) | P1 | S6 |
| PRD-007 | Modèle de l'assistant : `claude-haiku-4-5` est classé « Legacy » par Anthropic → évaluer le successeur avec le même benchmark avant tout changement | P2 | S6-S7 |
| ECO-003 | Continuité site → app (jalon M5 de l'app) côté site : `tool_results` (fin de l'écrasement de la liste d'attente, migration par le circuit de l'app), `.well-known` (liens universels), RPC `claim_site_history()` sur email vérifié | P2 | S7 |
| ECO-004 | Mesure de bout en bout au lancement de l'app : liens stores marqués (UTM) depuis les pages où l'app apporte plus (parcours, rappels, mentor), source « site » dans l'onboarding, tableau acquisition → activation | P2 | lancement |
