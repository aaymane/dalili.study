# Backlog SEO / GEO / Growth — Dalili

Mis à jour : 21/12/2026 (mission « finir le site » : bilan des 8 chantiers et décisions attendues dans `MISSION-SITE-2026-12.md`). **Sprint 6 clos et en production** (PR #15, #16 ; base de l'assistant synchronisée et vérifiée le 02/12). **Sprint 7 croissance proposé** (section en fin de fichier). **Sprint 5 fait** (ECO-001, ECO-002, CNT-005, PRD-005, PRD-006, PRD-001b volet recherche, GEO-001b, outil `check-claims`) — détail dans `SEO-CHANGELOG.md`. **Sprint 1 livré en production le 30/11/2026** ; sprint 2 en production (CRO-001, SEO-005 compte bloqué, LNK-001 universités) ; sprint 3 Campus France en production ; sprint 4 fait (QA-001 en CI, CNT-003, CNT-004, diagnostic assistant PRD-001, synchronisation sécurisée avec sauvegarde/restauration) (SEO-001 à SEO-004, TRK-001, PERF-001, QA-001) — détail dans `SEO-CHANGELOG.md`. Écosystème site + app : `ECOSYSTEM-WEB-APP.md` (règles d'impact §6). Analyse des refus de l'assistant : `docs/GUIDES-A-ECRIRE.md` (référence unique). Priorités : **P0** corrections critiques · **P1** fort impact · **P2** développement stratégique · **P3** expérimentations.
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
| CRO-003 | ✅ fait (S8, 02/12) : encart PDF au-dessus des étapes, case liste d'attente facultative, erreurs dans la page, `email_form_view` ; mesure après renforcement du trafic, sans test A/B | P1 | S8 |
| DATA-002 | ✅ fait (S8, 02/12) : `lib/log.ts`, `removeConsole` sauf `console.error` (détail dans le changelog) — Routes calendrier, simulateur, comparateur : retirer l'email et le contenu du message des journaux serveur (`console.log`) — donnée personnelle dans les logs Vercel | P1 | S8 |
| DATA-003 | ✅ fait sans migration (S8, 02/12) : `lib/waitlist.ts`, origine conservée, historique dans `metadata`, source envoyée par les 3 formulaires qui n'en avaient pas ; table `tool_results` à autoriser — Upsert `waitlist` (`onConflict: 'email'`, `ignoreDuplicates: false`) : le champ `source` est écrasé à chaque nouvelle inscription d'un même email → attribution par outil faussée ; conserver la première source (sans migration si possible, sinon circuit de l'app) | P2 | S8 |
| CNT-013 | ✅ fait (S8, 02/12) : 5 Instituts vérifiés sur if-maroc.org, sur les 2 pages TCF Maroc — `tcf-maroc-2026-guide-complet` : adresses des Instituts français de Casablanca (« 121 avenue Hassan II ») et Rabat (« 1 rue Abou Inane ») non vérifiées — les mêmes adresses étaient fausses pour les Espaces Campus France dans le guide Maroc (corrigé le 02/12) ; vérifier sur if-maroc.org avant correction | P1 | S8 |
| DATA-004 | ✅ fait (S8, 02/12) : événements vérifiés dans GA4, `waitlist_signup` marqué événement clé, conversion réservée aux nouveaux inscrits, `cta_click` bien émis (constat initial erroné) ; reste : marquer `partner_form_submit` comme événement clé (à valider) | P0 | S8 |
| CRO-004 ✅ (S8 ch. 3, 03/12) | Simulateur et comparateur : même traitement que CRO-003 (case liste d'attente facultative au lieu d'une inscription implicite, `alert()` remplacés par des erreurs dans la page) | P1 | S9 |
| DATA-005 | Inscription de test contrôlée en production (procédure dans `ANALYTICS-TRACKING.md`, accepter d'abord la mesure d'audience), puis lecture des seules lignes de test — à faire par le fondateur (0 ligne de test au 03/12) | P0 | S9 |
| CONS-001 ✅ (S8 ch. 3, 03/12) | Consentement GA4 (CNIL) : bandeau Accepter / Refuser, GA4 seulement après acceptation, « Gérer les cookies », `/confidentialite` à jour — GA4 ne mesure plus que les visiteurs consentants (comparabilité) | P0 | S8 |
| CNT-014 | `tcf-maroc-2026-guide-complet` : modes de paiement (« espèces généralement pas acceptées »), annulation (« 72 h ») et délais non sourcés, à vérifier sur if-maroc.org | P2 | S8 |
| CRO-002 | `/checklist` : bouton au-dessus de la ligne de flottaison sur mobile, mesure (11 % d'engagement) | P1 | S2 |
| CNT-002 | Hub `/villes` : H1 descriptif, tableau comparatif coût/loyer/CROUS servi en HTML | P1 | S2 |
| BUG-001 | ✅ diagnostiqué (S7, 02/12) : manque de trafic, pas de panne (`/calendrier` 12 vues, `/comparer` 29 vues en 3 mois ; route, PDF et envoi fonctionnent ; détail dans le changelog). Suites : DATA-002, DATA-003, CRO-003 — Vérifier les parcours calendrier (0 lead depuis juillet) et comparateur (0 depuis juin) sur un environnement de test **sans écrire en production** | P1 | S2 |
| GEO-002 | Auteurs réels + page À propos (méthode de vérification, fondateurs) | P2 | S3 |
| GEO-003 | Benchmark IA mensuel (30 requêtes, navigation privée) + suivi des sources IA dans GA4 | P2 | S2 |
| DATA-001 | `/stats` → baromètre trimestriel (questions agrégées par pays, coûts) | P2 | S4+ |
| PRD-002 | Comparateur comptes bloqués / AVI (données sourcées, neutre) — relevé en P1 le 02/12 : « compte bloqué » 447 impr., pos. 6,6, 0 clic (voir sprint 7) | P1 | S8 |
| PRD-003 | Calendrier Campus France par pays (refonte de `/calendrier` en pages pays) | P2 | S3 |
| AUTH-001 | Programme partenaires (associations étudiantes, Instituts français, universités) | P2 | continu |
| CNT-002b | ✅ fait (21/12, `fix/dates-campus-france-prolongees`) : les bureaux ont prolongé (Tunisie 08/01, Maroc, Algérie, Liban 15/01) ; à revoir après ces dates, avec Sénégal, Cameroun et Côte d'Ivoire — Mise à jour après les clôtures Campus France (calendrier JSON) : DAP le 11/12 (Tunisie) et le 15/12 (Maroc, Algérie, Sénégal, Cameroun, Liban), autres niveaux le 18/12 (Tunisie) et le 22/12 (Algérie) → passer l'article calendrier, `/calendrier`, les guides pays et l'encadré des pages Campus France en mode « après la date limite » à partir du 16/12, puis du 23/12 ; dates Côte d'Ivoire dès publication ; synchroniser l'assistant | P1 | S7 (16/12) |
| CNT-003 | Vérifier les montants « BGF » des guides Tunisie et Liban (700-800 €/mois, sans source officielle) — **fait (sprint 4)** | P1 | S4 |
| CNT-004 | Arbitrer les chiffres en attente : TCF Maroc, frais Campus France Maroc (`PENDING_FIGURES`) — **fait (sprint 4)** | P1 | S4 |
| CNT-015 | ✅ fait (21/12) : licence portail santé à la place de PASS et L.AS (rentrée 2027), DAP et Parcoursup distingués, recours visa (30 jours, CRRV), faux pourcentages retirés | P0 | mission site |
| CNT-016 | Témoignages de l'accueil et de l'article algérien, promesses « Dalili te connecte avec des mentors » (une trentaine de guides) : à confirmer ou reformuler — *décision fondateur* | P1 | mission site |
| LEG-002 | Durée de conservation des questions posées à l'assistant (aucune purge aujourd'hui) — *décision fondateur* | P1 | mission site |
| GRO-021 | « paiement campus france » (900 impressions, 0 clic) et « date limite 2027 » ou « calendrier 2027 » (600 impressions, 0 clic) : réponse courte dans les guides existants, après la relecture du 06/01 | P1 | janvier |
| UX-001 | ✅ fait (21/12) : premier écran de l'accueil, sommaire des articles, navigation, accessibilité ; outil `scripts/ux-audit.mjs` | P1 | mission site |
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
| PERF-003 | ✅ fait (S6, `seo/sprint-6-qualite`) : 48 PNG → WebP (83 → 4,7 Mo), redirections `.png` → `.webp`, `sizes` 900 px ; 5 PNG non référencés supprimés le 02/12 (validé par le fondateur ; l'ancienne miniature du Sénégal redirige vers `senegal-visa.webp`) — Miniatures d'articles en PNG brut : 53 fichiers, 92 Mo dans `public/images/blog` (≈ 1,8 Mo chacun, dont 4 « ChatGPT Image… » référencés nulle part) → WebP 1600×900 comme les 5 miniatures du 01/12/2026 ; la couverture déclare `sizes="…780px"` mais s'affiche à 898 px sur un écran de 1440 px (image légèrement agrandie) | P2 | S6 |
| PERF-004 | ✅ fait (suivi S5, branche `seo/sprint-5-polices`) — Polices Google (`Montserrat`, `Bebas_Neue`, `DM_Sans` dans `app/layout.tsx`) téléchargées pendant le build : préproduction Vercel de la PR #11 en échec le 01/12/2026 (`next/font` : réponse de Google Fonts sans URL de fichier attendue), alors que le même commit passe en CI et en local → polices hébergées dans le dépôt (`next/font/local`), build indépendant de Google | P2 | S6 |
| CNT-010 | ✅ fait (S6, commité avec `seo/sprint-6-qualite` : la branche `seo/sprint-6-miniature-calendrier` n'a jamais été créée) ; visuel actuel conservé temporairement (décision du 02/12), le fondateur prépare une version sans logo officiel → CNT-010b — Article `campus-france-calendrier-2026-2027` sans miniature : carte vide dans la grille `/blog` → visuel à fournir | P3 | S6 |
| CNT-011 | ✅ fait (S6) : 320 € (liban.campusfrance.org, 01/12/2026), `fraisCefLiban` ; synchronisation après fusion — Frais CEF Liban « environ 100 à 120 $ » sans source (`campus-france-liban-procedure-2026`, encadré, étape 4 et FAQ), repris tel quel par l'assistant (benchmark F10, 01/12/2026) → montant de liban.campusfrance.org daté, sinon « non publié au JJ/MM/AAAA » ; puis synchronisation | P1 | S6 |
| CNT-012 | ✅ fait (S6) : « au plus tôt 4 mois, au plus tard 2 mois » (service-public F2231, 01/12/2026), + adresse ANEF et validation « gratuite » corrigées dans les FAQ ; reste le rappel `renouvellement` de l'app (`offsetDays: 300`), à décider par le fondateur — Délai de demande du titre de séjour étudiant contradictoire : « 2 mois avant » (`ofii-validation-visa-etudiant-france-guide`), « 2 à 4 mois » (`visa-etudiant-france-tout-savoir-avant-partir`), « 3 à 4 mois » (`titre-sejour-etudiant-france-renouvellement`) ; l'assistant mélange les trois (benchmark P04) → règle officielle (service-public.fr / ANEF) datée, conseil pratique distinct, trois guides alignés | P1 | S6 |
| ECO-005 | Option : champ `thumbnail` (URL absolue) dans `GuideSummary` de l'API de contenu (ajout seulement) pour afficher les visuels dans l'app — décision produit côté app | P3 | — |
| CNT-006 | 🟡 en cours (01/12) : compte bloqué fait (page n° 1, 475 clics/3 mois) et ressources 891,80 €/mois + SMIC 12,51 € corrigés sur tout le site ; reste 30 encadrés, par clics GSC 3 mois : TCF Tunisie (169), faculté de médecine privée (146), bourses Tunisie (125), TCF Sénégal (95), CSS (84), coût médecine (83), Campus France Sénégal (67), carte Vitale (65)… ; plusieurs contiennent des estimations (« ~150-180 TND », « environ une fois par mois ») à vérifier ou retirer — Sources datées des encadrés « Points clés » : 30 encadrés citent une source sans date de relevé (liste : `node scripts/check-claims.mjs`) → revérifier chaque fait à la source, puis dater ; les 14 pages du top 20 d'abord | P1 | S6 |
| CNT-007 | ✅ fait (S6, branche `seo/sprint-6-assistant-contenu`) : TLScontact (Tunis, Sfax) d'après france-visas.gouv.fr, relevé le 01/12/2026 — Prestataire visa en Tunisie : le guide visa Tunisie cite VFS Global, le guide « Étudier depuis la Tunisie » TLScontact → vérifier sur france-visas.gouv.fr et aligner | P1 | S6 |
| CNT-008 | Affirmations sensibles sans source : 2 444 repérées, ~2 100 sans source à proximité (beaucoup d'estimations de budget) → traiter par trafic : villes et universités (loyers, coûts), budget, sécurité sociale | P2 | S6-S8 |
| PRD-001c | ✅ mesuré le 01/12 (65 questions, 0,24 $) : 0,55 = 49 bonnes, 0 refus injustifié, repli 7,7 % contre 47 / 3 / 12,3 % à 0,60, aucune invention ; 0,55 validé par le fondateur et appliqué dans le code (branche `seo/sprint-6-assistant-contenu`) — Benchmark, volet génération (réponses justes, inventions, coût, latence) : `node --env-file=.env.local scripts/assistant-benchmark.mjs` avec `ANTHROPIC_API_KEY` en local, après la synchronisation du sprint 5 ; améliorer la confirmation plein texte (V12 refusé à tort) | P1 | S6 |
| PRD-007 | Modèle de l'assistant : `claude-haiku-4-5` est classé « Legacy » par Anthropic → évaluer le successeur avec le même benchmark avant tout changement | P2 | S6-S7 |
| CNT-010b | Miniature de l'article calendrier sans logo officiel de Campus France (visuel fourni par le fondateur) → WebP 1600×900, même nom de fichier | P3 | quand fourni |
| KB-001 | Base de l'assistant : 8 réponses de FAQ identiques mot pour mot entre guides pays (bourses, TCF, avis Campus France, VLS-TS, frais Aix/Strasbourg) occupent deux places dans les extraits retenus → dédoublonner par `content_hash` au moment de la recherche (`mergeMatches`, site et app) | P3 | S8 |
| ECO-003 | Continuité site → app (jalon M5 de l'app) côté site : `tool_results` (fin de l'écrasement de la liste d'attente, migration par le circuit de l'app), `.well-known` (liens universels), RPC `claim_site_history()` sur email vérifié | P2 | S7 |
| ECO-004 | Mesure de bout en bout au lancement de l'app : liens stores marqués (UTM) depuis les pages où l'app apporte plus (parcours, rappels, mentor), source « site » dans l'onboarding, tableau acquisition → activation | P2 | lancement |

## Sprint 7 — Croissance SEO / GEO (validé le 02/12/2026 : GRO-001 à GRO-005 et GRO-010 livrés sur `seo/sprint-7-croissance`, relecture le 06/01/2027)

Données : GSC 3 mois et 28 jours au 30/11/2026 (onglets 4 et 5 de l'audit), Semrush (onglet 7), Aperçus IA testés le 30/11 (onglet 14), inventaire d'indexation (onglet 2), liens internes relevés dans le dépôt le 02/12. « Potentiel » = impressions 3 mois × 8 % − clics actuels, si la page atteint le top 3 : **plafond théorique, pas une prévision**. Pages dont le titre a changé entre le 30/11 et le 02/12 (médecine, compte bloqué, bourses Sénégal, Campus France Algérie) : pas de retouche avant la mesure à J+28.

Règle de chaque action : état avant (title, meta, H1, position) dans `SEO-CHANGELOG.md`, chiffres depuis `regulatory-figures.ts` ou `campus-france-calendar.json`, revue à J+28 dans GSC, base de l'assistant synchronisée après fusion. Aucun slug modifié (contrat de l'app).

### P0 — Fenêtre Campus France (dates limites du 11 au 22/12/2026)

| ID | Page | Constat (données) | Action | Potentiel |
|---|---|---|---|---|
| GRO-001 | ✅ livré le 02/12 (`seo/sprint-7-croissance`, détail et mesure de départ dans le changelog) — `/blog/campusfrance-maroc-guide-complet` (titre inchangé depuis le 26/06) | 2 193 impr. en positions 4-20, 4 clics ; « frais campus france maroc » pos. 9, « maroc campus france » 209 impr. pos. 7,1, 0 clic ; Semrush « maroc france campus » 1 600/mois pos. 9 | Title et meta sur la date limite (15/12/2026, 23 h 59 heure marocaine) et les frais (`fraisCefMaroc`) ; encadré-réponse en tête (date, frais, 3 étapes, lien vers l'article calendrier) | +172 clics/3 mois |
| GRO-002 | ✅ livré le 02/12 (`seo/sprint-7-croissance`, détail et mesure de départ dans le changelog) — `/blog/campusfrance-senegal-guide-inscription-dakar` (titre du 06/08) | 3 982 impr. en positions 4-20, 15 clics ; « campus france sénégal inscription » 468 impr. pos. 7,1 (CTR 0,2 %) ; « contact campus france sénégal » 745 impr. pos. 7,8 | Title et meta sur l'inscription 2027 (date limite du 15/12) et le contact ; bloc « Contact officiel » sourcé et daté (adresse, canaux de l'Espace Campus France Sénégal). Ne pas viser la requête navigationnelle « campus france sénégal » (11 550 impr.) | +305 clics/3 mois |
| GRO-003 | ✅ livré le 02/12 (`seo/sprint-7-croissance`, détail et mesure de départ dans le changelog) — `/blog/tcf-tunisie-centres-dates-2026` (titre du 26/06, 169 clics/3 mois) | « tcf tunisie prix » 247 impr. pos. 7,5, 0 clic ; « tcf dap tunisie » 146 impr. ; encadré « Points clés » à estimations non sourcées (CNT-006, page n° 1 de la liste) ; **0 lien éditorial entrant** | Prix relevés à la source (Institut français de Tunisie), datés ; title avec « prix » ; section TCF DAP / TCF TP ; liens depuis les guides Campus France, visa et bourses Tunisie. Date limite DAP Tunisie : 11/12 | +178 clics/3 mois |
| GRO-004 | ✅ livré le 02/12 (`seo/sprint-7-croissance`, détail et mesure de départ dans le changelog) — `/blog/lettre-motivation-campus-france-exemple-2026` | « Explorée, non indexée » au 30/11 ; absente des SERP testées ; 4 liens entrants, aucun depuis une page à trafic ; sujet du moment (dossiers à finaliser avant le 15/12) | 5 exemples complets par cursus (licence, master, médecine, école, réorientation) + structure ; liens depuis les 6 guides Campus France pays et l'article calendrier ; demande d'indexation | page aujourd'hui invisible |

### P1 — Requêtes à volume en positions 4-20 (titres stables depuis juin-août)

| ID | Page | Constat | Action | Potentiel |
|---|---|---|---|---|
| GRO-005 | ✅ livré le 02/12 (`seo/sprint-7-croissance`, détail et mesure de départ dans le changelog) — `/blog/frais-scolarite-universite-france-etudiant-etranger-2026` ↔ `/blog/cvec-2026-2027-montant-paiement-exoneration` | Cannibalisation : le title des frais de scolarité (« CVEC + frais de scolarité 2026… ») capte les requêtes CVEC (1 361 impr., pos. 9-10, 2 clics) alors que le guide CVEC existe depuis le 01/11 ; Semrush « cvec 2026 » **8 100/mois**, pos. 13 | Title des frais recentré sur les droits d'inscription ; section CVEC réduite à 2 lignes + lien vers le guide CVEC (mapping déjà décidé) ; liens vers le guide CVEC depuis compte bloqué, budget, checklist, arrivée | +106 clics/3 mois sur la page frais ; tête de requête la plus volumineuse à portée |
| GRO-006 ✅ (S8 ch. 3, 03/12 : titre ameli, réponse autonome, fusion + 301) | `/blog/carte-vitale-etudiant-etranger-guide` (titre du 06/08) | « carte vitale étudiant étranger » pos. 18 ; Semrush « ameli etudiant etranger » 5 400/mois pos. 12, « amelie etudiant etranger » 1 300 pos. 7 ; « etudiant-etranger.ameli.fr inscription » 143 impr. pos. 4,7, 0 clic ; Aperçu IA présent, Dalili non cité | H2 + réponse extractible « S'inscrire sur etudiant-etranger.ameli.fr : étapes » (source ameli datée) ; title avec « ameli » ; fusion + 301 de `securite-sociale-etudiante-france-inscription` (non indexée, décision du mapping) | +152 clics/3 mois |
| GRO-007 ✅ (S8 ch. 3, 03/12 : titre ex-CMU, plafonds vérifiés) | `/blog/securite-sociale-complementaire-sante-solidaire-etudiant-etranger` (titre du 22/06) | 984 impr., 1 clic ; « cmu etudiant etranger » pos. 13, « css etudiant » pos. 9, « sécurité sociale étudiant étranger » pos. 17 ; 2 liens éditoriaux entrants | Title « sécurité sociale + CSS (ex-CMU) » ; liens depuis carte Vitale, budget, arrivée, OFII | +78 clics/3 mois |
| GRO-008 | `/blog/ofii-validation-visa-etudiant-france-guide` (titre du 21/06) | 611 impr., 3 clics ; « validation visa etudiant etranger » pos. 10, « prix validation visa long séjour » pos. 8 | Title et meta avec le prix de la validation (montant sourcé et daté) et le délai de 3 mois | +45 clics/3 mois |

### P1 — Indexation (levier structurel)

| ID | Constat | Action |
|---|---|---|
| GRO-009 | Constat du 02/12 (inspection d'URL) : le guide CVEC, publié le 01/11, est inconnu de Google malgré le sitemap lu le 30/11 → indexation demandée ; à recontrôler avec les autres pages récentes — 33 pages « explorées, non indexées » au 30/11 : 11 guides villes, 4 universités, hubs `/villes`, `/calendrier`, `/comparer`, 12 articles (lettre de motivation, budget, titre de séjour, Liban, médecine admission…) | 1) Inspection d'URL dans GSC (lecture) pour connaître l'état au 02/12 après les sprints 5-6 ; 2) par lot : contenu propre à la page (tableau de coûts sourcé pour chaque ville), liens depuis les pages pays et les piliers, puis demande d'indexation ; `/calendrier` en premier (saison) |
| GRO-009b | Lot 1 fait (S8, 02/12) : `/calendrier`, `/comparer` (contenu serveur + FAQ visible), images de partage prégénérées (9 erreurs 5xx). Lots suivants : 11 villes + `/villes` (contenu propre et sourcé par ville, liens depuis les pages pays), 4 universités, 15 articles ; `securite-sociale-etudiante-france-inscription` traitée avec GRO-006 (fusion) ; demandes d'indexation après déploiement | P1 | S8-S9 |
| GRO-009c | Demandes d'indexation restantes (quota d'environ 5 par jour ; Aix-Marseille refusée deux fois le 03/12, quota épuisé) : 03/12 Sorbonne, Lille, Grenoble faits ; à suivre : Aix-Marseille, `/villes`, Lyon, Bordeaux, Lille (ville), Marseille, puis les autres villes et les articles mis à jour après déploiement (budget, médecin traitant, CROUS, alternance). Liens depuis les pages pays vers les villes : à décider avec des données de destination par pays | P1 | S8-S9 |

### P1 — Maillage interne stratégique (≈ 20 liens éditoriaux, sans nouveau composant)

| ID | Sources (pages à trafic) | Cibles | Pourquoi |
|---|---|---|---|
| GRO-010 | ✅ livré le 02/12 (`seo/sprint-7-croissance`, détail et mesure de départ dans le changelog) — compte bloqué (475 clics/3 mois), faculté de médecine privée, bourses Tunisie et Sénégal, guide médecine (9 liens externes), calendrier TCF Maroc | guide CVEC, CSS, carte Vitale, lettre de motivation, article calendrier, TCF Tunisie, guides Campus France Sénégal et Maroc | Les cibles P0-P1 reçoivent 0 à 2 liens éditoriaux depuis les pages qui ont de l'autorité ; ancres descriptives, un lien par section pertinente |

### P2 — GEO (moteurs de recherche IA)

| ID | Constat | Action |
|---|---|---|
| GRO-011 🟡 (S8 ch. 3, 03/12 : 5 pages sur 6 ; frais de scolarité après le 06/01) | Aperçu IA présent mais Dalili non cité alors que la page est classée : carte Vitale (pos. 7), logement CROUS (pos. 3) ; absent : frais de scolarité, alternance, « combien d'argent pour étudier en France », Cameroun ; 96 sessions venues d'assistants IA en 3 mois (Gemini 55, ChatGPT 18, Claude 8, Perplexity 12) | Sur ces 6 pages, sous chaque H2 clé : réponse autonome de 40-60 mots (chiffre + source officielle + date), tableau HTML daté (levier 3 de `GEO-STRATEGY.md`) ; benchmark mensuel (GEO-003) sur les mêmes 30 requêtes pour mesurer |

### P2 — Acquisition de futurs utilisateurs de l'app (avant lancement)

| ID | Constat | Action |
|---|---|---|
| GRO-012 | App pas encore sur les stores (`APP-LAUNCH-STRATEGY.md`) ; 76 inscrits à la liste d'attente ; parcours calendrier sans inscription depuis juillet (BUG-001) | Pendant la fenêtre Campus France : appel à la liste d'attente contextualisé (« Reçois un rappel avant ta prochaine échéance ») sur l'article calendrier et les guides Maroc, Sénégal, Tunisie, mesuré par `waitlist_signup` par page ; BUG-001 vérifié d'abord, sans écrire en production. Liens de store marqués (UTM) seulement au lancement |

### P2 — Backlinks de qualité (sans achat)

| ID | Constat | Action |
|---|---|---|
| GRO-013 | 20 liens externes vus par GSC (euromedpath.com ×9 vers le pilier médecine, linkedin, reddit) ; profil Semrush artificiel (98 % AS 0-10, réseau « dangereux ») | 1) Liste privée de 20 cibles dans `.seo-private/` (associations d'étudiants maghrébins et ouest-africains, services relations internationales, centres TCF, presse diaspora) ; 2) ressource citable : tableaux TCF et calendrier Campus France consolidés, datés et sourcés ; 3) mentions sans lien de « Dalili » à convertir ; 4) actions manuelles GSC vérifiées chaque mois, pas de désaveu massif sans preuve d'achat. Objectif 90 jours : +15 domaines référents pertinents (`GROWTH-STRATEGY.md`) |

### Nouveaux contenus à fort potentiel (après P0-P1, une intention = une URL)

| ID | Sujet | Données | Décision |
|---|---|---|---|
| GRO-014 | TCF DAP : prix, centres par pays, différence avec le TCF TP | « tcf dap tunisie » 146 impr., « prix tcf dap » (GSC) ; onglet 11 | Page dédiée multipays si les requêtes TCF DAP hors Tunisie persistent après GRO-003 |
| GRO-015 | « Combien d'argent pour étudier en France » | Absent des SERP et des Aperçus IA testés ; guide budget non indexé au 30/11 | Encadré-réponse chiffré (891,80 €/mois, budget annuel) dans le guide budget existant + indexation (GRO-009) |

### Cinq sujets validés par le fondateur (06/12/2026), dans cet ordre — recherche avant toute rédaction

Règle : aucun guide publié avant présentation de la recherche (SERP, intentions, GSC/Semrush/Trends, questions réelles, sources officielles par pays, cannibalisation, maillage, estimation de trafic avec hypothèses) et validation. Chaque sujet est étudié sous quatre angles : acquisition, utilité pour l'étudiant, conversion vers l'app, monétisation.

| Rang | ID | Sujet | État | Données de départ | Décision proposée |
|---|---|---|---|---|---|
| 1 | GRO-016 | Entretien Campus France (questions, déroulement par pays, préparation) | 🔎 recherche livrée le 06/12 : `RECHERCHE-ENTRETIEN-CAMPUS-FRANCE.md` | Semrush : 1 400/mois (DZ 590), variantes 1 900 (FR) + 1 500 (DZ), KD 13 ; GSC : pos. 28 sur la requête principale ; Trends : 60 % de la demande de fin nov. à début mars, pics en baisse depuis 2022 | Nouvelle URL `/blog/entretien-campus-france` + fiche de préparation sans IA ; simulateur IA reporté après le lancement de l'app ; en attente de validation |
| 1 bis | GRO-020 | Corriger `/faq/campus-france` (avis, recours, pays, plateforme) | à faire, prérequis de GRO-016 | Contredit la réponse du ministère au Sénat (04/09/2025) : l'avis n'est pas communiqué à l'étudiant et n'est pas un critère du visa sauf fraude ; « 30 pays », « EduFrance », « taux de révision 15-20 % » sans source | Réécrire les réponses concernées avec sources datées |
| 2 | GRO-017 | TCF Algérie 2026-2027 (centres, prix, dates, TCF DAP/TP) | à rechercher | Aucun guide TCF Algérie (guides TCF Maroc, Tunisie, Sénégal existants) ; Algérie = 1er marché de « entretien campus france » | Recherche après validation de GRO-016 |
| 3 | GRO-018 | Campus France Cameroun 2027 | à rechercher | Trends : « campus france cameroun » 35 de moyenne sur 12 mois (la plus forte des 5 requêtes comparées) ; existant : `/blog/etudier-en-france-depuis-cameroun` et `/pays/etudier-en-france-depuis-cameroun` | Vérifier d'abord la cannibalisation avec ces deux pages |
| 4 | GRO-014 | TCF DAP : prix par pays | à rechercher (sujet déjà au backlog, ci-dessus) | Trends : 16 de moyenne, pic fin août-septembre ; TCF DAP déjà traité dans les guides TCF Tunisie, Maroc, Sénégal | Page multipays seulement si elle ne cannibalise pas les guides TCF pays |
| 5 | GRO-019 | Changement de statut étudiant → salarié | à rechercher | Trends : « changement de statut etudiant salarie » ≈ 0 en formulation exacte, à remesurer avec d'autres formulations ; aucune page dédiée (mentions dans le guide Sénégal) | Mesurer la demande réelle avant toute décision |

| PRD-002 | Comparateur neutre comptes bloqués / AVI | « compte bloqué » 447 impr., pos. 6,6, 0 clic ; concurrents commerciaux (avicenter) | Passe en P1 : tableau sourcé (frais, délais, pays acceptés) dans le guide, liens `sponsored` si partenariat |

**Proposition de sprint 7 (cette semaine, avant le 11/12)** : GRO-001 à GRO-004 + GRO-010 (liens vers ces pages) + GRO-005 (CVEC). Puis sprint 8 : GRO-006 à GRO-009, GRO-011, GRO-012. Revue J+28 : 06/01/2027.
