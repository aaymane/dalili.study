# Lancement de l'application : stratégie commune site + app

> 01/12/2026. Complète `ECOSYSTEM-WEB-APP.md`. Préparée depuis le dépôt du site, sans modifier l'app : ce qui relève de l'app est une proposition pour son équipe (`dalili-app/docs/VISION.md`, jalon M5).
> Principe : le site fait venir et convainc ; l'app accompagne et fait revenir. Aucun bouton vers une app absente des stores, aucun croisement d'identité entre GA4 et PostHog.

## 1. Point de départ (faits)

| Élément | État au 01/12/2026 | Source |
|---|---|---|
| App | MVP complet dans le code, builds EAS de prévisualisation, pas sur les stores | `dalili-app/docs/ETAT.md` |
| Avant lancement | tests iPhone à deux comptes, règle des mineurs, relecture de la charte et de l'arabe | idem |
| Liste d'attente | 76 inscrits (web 49, simulateur 21, calendrier 4, comparateur 2) | Supabase, agrégat |
| Mesure site | GA4 : `cta_click`, `assistant_*`, `simulator_*`, `checklist_download`, `waitlist_signup`… sans donnée personnelle | `ANALYTICS-TRACKING.md` |
| Mesure app | PostHog UE, après accord, anonyme, 13 événements | `dalili-app/docs/ETAT.md` (§17) |
| Liens universels | `/.well-known/apple-app-site-association` : 404 ; pas d'`assetlinks.json` | vérifié le 01/12 |
| Continuité site → app | pas de `tool_results`, pas de `claim_site_history()` (jalon M5) | Supabase |
| Parcours de l'app | dates Campus France officielles et invariant « aucun rappel après l'échéance » (sprint 5) | `journey.json`, CI |
| Base partagée | plan Free : aucune sauvegarde automatique, 1 Go de stockage pour tout le projet | `dalili-app/docs/SUPABASE.md` |

## 2. Conditions avant d'ouvrir l'acquisition vers l'app

1. Décisions des fondateurs listées par l'app (mineurs, charte, arabe) et tests à deux comptes.
2. **Supabase Pro** (sauvegardes, stockage) : l'app conserve des documents d'identité (coffre).
3. Rotation des clés exposées autrefois sur des Preview Vercel (`ETAT.md`).
4. Contrat de l'API de contenu protégé en CI (fait au sprint 5) ; base de l'assistant synchronisée à chaque fusion de contenu.

## 3. Liens profonds (deep links)

| Élément | Où | Détail |
|---|---|---|
| `/.well-known/apple-app-site-association` | site | JSON sans extension, `Content-Type: application/json`, servi en 200 sans redirection ; `applinks` pour `/blog/*`, `/pays/*`, `/calendrier`, `/simulateur` ; identifiant d'équipe et bundle fournis par l'app (`app.json`) |
| `/.well-known/assetlinks.json` | site | nom du paquet Android et empreinte SHA-256 du certificat de signature EAS (fournis par l'app) |
| `associatedDomains` / `intentFilters` | app | `app.json` (dalili.study) ; correspondance `blog/[slug]` → fiche guide, le reste → web |
| Bannière iOS (`apple-itunes-app`) | site | seulement quand l'identifiant App Store existe |
| Tests | les deux | validateur AASA d'Apple, `adb shell pm verify-app-links` ; impossible dans Expo Go (build de développement ou store) |

Effet SEO : aucun (fichiers non indexés, pages web canoniques inchangées).

## 4. Acquisition web → mobile

Le site ne pousse l'app que là où elle apporte plus qu'une page :

| Page ou moment | Message (après lancement) | Pourquoi |
|---|---|---|
| Article et outil calendrier Campus France, guides pays | « Reçois un rappel avant ta date limite » | rappels de l'app calés sur les dates officielles |
| Guide compte bloqué, checklist | « Range tes justificatifs dans ton coffre » | coffre de documents |
| Résultat du simulateur | « Suis ton budget et tes étapes dans l'app » | continuité (M5) |
| Après une réponse de l'assistant | « Continue dans l'app : ton parcours garde ta question en contexte » | même cerveau, contexte pays et étape |
| Pages vues sur ordinateur | QR code vers les stores | passage au téléphone |

- **Liste d'attente** : email de lancement aux 76 inscrits, seulement si le texte d'inscription couvrait l'information sur l'app (à vérifier avant l'envoi), lien de désinscription, délivrabilité réglée (SPF, DKIM, DMARC : `ETAT.md`, étape 8).
- **Liens marqués** : chaque lien vers un store porte une source (`utm_source=dalili.study&utm_medium=<emplacement>`) ; liens de campagne App Store Connect (`pt`, `ct`) et paramètre `referrer` de Google Play.

## 5. Activation

| Indicateur | Définition | Outil |
|---|---|---|
| A1 | onboarding terminé (profil avec pays et date d'arrivée) | PostHog (accord) |
| A2 | première étape du parcours cochée dans les 7 jours | PostHog |
| A3 | rappels activés | PostHog |
| A4 | première question à Dalili IA | PostHog + `assistant_queries` (canal `app`, agrégat) |

Leviers déjà construits dans l'app : Brief du jour, billet, « Ton chemin », rappels. Leviers côté site : continuité M5 (`tool_results` + `claim_site_history()` sur email **vérifié par code**, préremplissage avec confirmation), à passer par le circuit de migration de l'app.

## 6. Fidélisation

- Rappels fiables : l'invariant du parcours (CI) empêche tout rappel après une date limite officielle ; un report officiel (ex. Algérie, 10/11/2026) mis à jour dans `campus-france-calendar.json` arrive dans l'app sans mise à jour du store.
- Alerte « date limite reportée » (proposition pour l'app) : déclenchée par un changement réel du calendrier officiel, jamais par du marketing.
- Mentors, communauté, coffre : rétention propre à l'app ; le site n'en fait pas de copie.
- Indicateurs : actifs à J7 et J30, étapes cochées par mois, appels mentor réalisés, taux de désactivation des notifications.

## 7. ASO (référencement dans les stores)

- Mots-clés à partir de la demande réelle mesurée sur le site (Search Console) : « campus france », « compte bloqué », « visa étudiant », « TCF », « CVEC », « logement étudiant », par pays. Les volumes des stores se mesurent ensuite dans App Store Connect et la Play Console : **aucun volume inventé**.
- Fiche en français, arabe et anglais (l'app est déjà traduite) ; captures du parcours, des rappels, de Dalili IA avec ses sources, du coffre.
- Mentions de confidentialité cohérentes avec l'app (PostHog après accord, aucun profil de personne) et avec la politique du site.
- Demande d'avis après un moment de réussite (visa coché, appel mentor terminé), jamais à l'ouverture.

## 8. Mesure multiplateforme

| Étape | Mesure | Outil |
|---|---|---|
| Recherche → site | clics, CTR, citations IA | GSC, GA4 |
| Site → store | `app_store_click` (store, emplacement), sans donnée personnelle | GA4 (événement à ajouter au lancement) |
| Store → installation | campagnes App Store Connect, referrer Google Play | consoles des stores |
| Installation → activation | A1 à A4, source d'installation lue au premier lancement (après accord) | PostHog |
| Qualité commune | taux de refus de l'assistant par canal | `assistant_queries` (agrégat hebdomadaire) |

Aucune jointure individuelle entre GA4, PostHog et Supabase : les tableaux de bord comparent des agrégats par source et par semaine.

## 9. Proposition de calendrier

| Sprint | Site (ce dépôt) | App (son dépôt, ses sessions) |
|---|---|---|
| S6 | préparer les deux fichiers `.well-known` (valeurs fournies par l'app), page `/app` en brouillon non liée, événement `app_store_click` | identifiants de signature, `associatedDomains`, `intentFilters` |
| S7 | `tool_results` + `claim_site_history()` via le circuit de migration de l'app ; textes des CTA | préremplissage confirmé, « Content de te revoir » |
| Lancement | CTA contextuels, QR code, email à la liste d'attente | fiches des stores, campagnes, demande d'avis |
