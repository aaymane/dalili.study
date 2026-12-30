# Journal SEO / GEO / Tracking

Chaque entrée : date · ID backlog · fichiers · URL concernées · état avant (title/meta/H1/position si page à trafic) · tests réalisés · date de relecture.


## 2026-12-30 (9) — Logement Crous : la bonne démarche pour un étudiant international, vraies résidences, vraies bourses
- **Erreur corrigée sur tout le site** : nous disions de déposer un dossier social étudiant (DSE) « dès janvier ». Un étudiant international n'y passe en général pas : il demande sur trouverunlogement.lescrous.fr pendant la phase complémentaire (7 juillet en 2026). Sources lues le 30/12/2026 : etudiant.gouv.fr (« Comment demander un logement en résidence Crous »), service-public.gouv.fr (A18327, F31912), trouverunlogement.lescrous.fr. Touche le guide Crous (réécrit, même URL), 6 autres articles, 13 villes, 14 universités, la FAQ logement, le calendrier et les avis.
- Retirés du guide Crous car faux ou invérifiables : « points » pour l'éloignement d'un étudiant étranger, champ « situation particulière », délai de réponse de 1 à 4 mois. Ajoutés : qui fait un DSE ou non, les deux phases, les étapes, le garant.
- Garant : le Crous en demande un (Visale accepté). `visale-refuse-proprietaire-que-faire` disait « aucun garant ».
- Résidences Crous : la plupart des noms cités n'existaient pas dans la liste officielle. Remplacés par celle-ci (`node scripts/fetch-crous.mjs`, `lib/data/crous-residences.json`), affichée en entier sur les pages villes. Nombres de logements et taux d'attribution retirés, faute de source.
- Bourses des 14 universités relues à la source : montants inventés (« 1 000 à 5 000 € par an ») remplacés par les vrais dispositifs et leur page officielle. Eiffel : les frais de scolarité ne sont pas pris en charge, contrairement à ce que disaient 7 fiches. Retirés faute de source : bourses régionales, maisons de négoce, Aerospace Valley, Pôle Cyber, accès privilégié aux stages du Parlement européen, AMCI, CMEP et CNOUS comme financeurs.
- Loyers des résidences privées et de la colocation retirés des fiches universités (sans source) ; le tableau ANIL et Campus France reste la référence.
- Reste à vérifier : associations, partenaires, admissions, FAQ des universités ; textes des 15 villes.

## 2026-12-30 (8) — Universités : chiffres officiels, fin des chiffres sans preuve
- Source unique `lib/data/universities-official.json`, générée par `node scripts/fetch-universities.mjs` (données ouvertes du ministère) : inscrits 2024-2025, étudiants venus de l'étranger, emploi salarié en France 18 mois après un master (InserSup).
- Retirés des 14 fiches et du comparatif, faute de source : classements QS, THE, Shanghai et leurs rangs français, « X % des masters trouvent un emploi », notes Dalili sur 5. Remplacés par les trois chiffres ci-dessus.
- Corrigés : AMU n'est pas « la plus grande université francophone » (2e de France derrière Lille) ; Clermont est I-SITE, pas IdEx ; labels IDEX de Lyon, Toulouse et Lille retirés ; noms actuels Université de Toulouse et Université Bourgogne Europe ; effectifs des 14 pages villes concernées.
- Reste à vérifier fiche par fiche : nombre de logements CROUS, bourses propres, dates, loyers des résidences privées, partenaires, associations.

## 2026-12-30 (7) — Nouveau chat « la conversation est un vol »
- Fenêtre redessinée : la Terre et l'avion à l'ouverture, une page blanche pour lire, un avion qui part avec la question et se pose avec la réponse, les guides cités en billets. Son style n'est chargé qu'à l'ouverture (`components/assistant/assistant.css`).
- Un lien de guide ferme le chat ; la conversation est gardée jusqu'au rechargement (`lib/assistant-chat.ts`). Arrêter, réessayer, copier, écouter, agrandir, nouvelle conversation. Carte 3114 en cas de détresse.
- Pays de départ choisi dans le chat (partagé avec le billet de l'accueil), envoyé avec la question ; page Confidentialité mise à jour. Un autre pays cité dans la question l'emporte.
- Questions proposées par le chat : réponse complète et sourcée gardée 6 h, sans nouvel appel à l'IA. Ces reprises n'apparaissent pas dans le journal des questions.
- Correction : France Victimes est au 116 006 (justice.fr), pas au 3114, qui est le numéro national de prévention du suicide. Page Paris : recours contre un refus de visa en 30 jours, pas 2 mois. Université de Lille : retrait de l'alliance 4EU+ (elle n'en est pas membre, 4euplus.eu), de la carte « Imagine R » et du téléphérique. Resynchroniser l'assistant.

## 2026-12-30 (6) — Assistant plus rapide et plus précis

- Fonctions Vercel à Dublin (`regions: ["dub1"]`, `vercel.json`) : la base Supabase est en Irlande (`eu-west-1`) et les fonctions tournaient à Washington. Vaut pour toutes les routes serveur, celles de l'app comprises.
- La reformulation ne se lance plus pour une question bien écrite, et se fait pendant la première recherche pour les autres. Premiers mots mesurés en local : 0,7 à 1,6 s, contre 1,7 à 2,2 s (hors toute première question).
- À l'ouverture de la fenêtre, `GET /api/assistant` réveille la fonction et la base (sans API payante).
- Classement : une fiche de ville, d'université ou de pays non citée passe après les guides généraux (`rankForPlaces`). Seuil de pertinence inchangé. 8 extraits au lieu de 6.
- Travail pendant les études : l'exception des étudiants algériens est toujours rappelée quand la nationalité n'est pas connue.

## 2026-12-30 (5) — Assistant : plusieurs questions dans un message

- « Lille ou Toulouse ? Et en France ? » était cherché en un bloc, et la seconde question restait sans guide. Chaque question est maintenant cherchée séparément (3 au plus), avec 9 extraits au lieu de 6. L'assistant n'écrit plus qu'une ville « n'apparaît pas » dans un classement qu'il n'a lu qu'en partie.

## 2026-12-30 (4) — Avion depuis un pays sans dates publiées

- Côte d'Ivoire : faute de dates officielles, l'avion restait posé sur Abidjan, à moitié caché par le billet. Il vole maintenant à mi-route, sans trait parcouru ; le billet dit toujours que les dates ne sont pas publiées. Vaut pour tout pays dans ce cas.

## 2026-12-30 (3) — Terre plus rapide, mot « DALILI » dessiné, assistant sur Haiku 5.5

- Accueil : les images de la Terre et de l'avion sont préchargées avec la page (elles attendaient la fin du JavaScript), le globe n'est plus dans un fichier à part, et l'animation d'arrivée est plus courte. Le vol garde son rythme quand on change de pays.
- Logo : « DALILI » était du texte espacé ; il est maintenant dessiné avec les angles coupés du symbole (`lib/wordmark.ts`, `components/Wordmark.tsx`) : menu, pied de page et PDF.
- Assistant (site et app) : `claude-haiku-4-5` remplacé par `claude-haiku-5-5`, dix fois moins cher par jeton. Sur le site, la réponse s'écrit maintenant au fur et à mesure (option `stream` ; sans elle, réponse inchangée). Compréhension : quand la recherche trouve mal (fautes, langage SMS, darija en lettres latines, inquiétude), le message est d'abord reformulé, puis cherché de nouveau (`understandQuestion`) ; 12 messages mal écrits sur 12 obtiennent une réponse, contre 6 avant. Consignes ajoutées : réponse d'abord, 120 mots, calculs montrés, situation de l'étudiant prise en compte, une seule question de précision, aucun classement sans source. Les règles « uniquement les extraits » et « aucun chiffre inventé », le seuil et le contrôle des sources ne changent pas. Contrat de l'API inchangé.
- GEO : `/llms.txt` ajouté, généré depuis les données du site (outils, chiffres officiels avec leur source, guides par thème, pays, villes, universités). Effet non démontré à ce jour : complément peu coûteux, pas un levier principal. Accès vérifié pour 15 robots (OpenAI, Anthropic, Perplexity, Google, Bing, Mistral, Apple, Meta, DuckDuckGo) : tous reçoivent la page.

## 2026-12-30 (2) — Coût de la vie à Lille et à Rennes : phrases alignées sur le classement UNEF 2026

- Repéré en contrôlant l'assistant après la mise en ligne : il présentait Lille comme la ville « la moins chère de France », d'après nos propres textes.
- `etudier-a-lille` : « loyers les plus abordables des grandes métropoles » et « moins chère que toutes les grandes métropoles » remplacés par la comparaison vérifiée (moins chère que Paris, Nice, Lyon et Bordeaux, à égalité avec Toulouse). Colocation : elle n'est plus annoncée moins chère qu'une chambre CROUS.
- `universite-de-lille` : colocation alignée sur la page ville (310 à 460 €, estimation Dalili, au lieu de 280 à 420 €).
- `universite-rennes-1` : « l'une des plus abordables de France » (deux fois) remplacé par sa vraie place, au milieu du classement.
- Même correction pour `universite-de-lille` (verdict), `etudier-a-dijon`, `etudier-a-clermont-ferrand` (texte et meta description) et `universite-de-nantes` : plus de « le plus bas de France » sans source.
- Source : classement UNEF 2026, déjà cité dans `villes-etudiantes-moins-cheres-france-2026`. Aucun titre, URL ni question de FAQ modifié.

## 2026-12-30 — « Ton vol » sur l'accueil, miniatures des guides, invitation à l'application

- Accueil : le grand avion décoratif est remplacé par la Terre de l'application (images NASA, domaine public ; `components/FlightGlobe.tsx`). Choisir un pays la fait tourner et trace la route jusqu'à Paris. La place de l'avion est calculée : part du temps écoulé entre l'ouverture des dossiers et la prochaine date limite officielle (`lib/deadline.ts › flown`, dates de `campus-france-calendar.json`). Même repère sur le billet, donc aussi sur les pages pays. Au défilement, plongée vers Paris. Sans WebGL : ciel étoilé. Mouvement réduit : image fixe.
- L'avion posé sur la route est celui de Dalili (deux images de 15 Ko, une par sens de vol).
- Photo de Paris sur téléphone : la version verticale était étirée en hauteur ; refaite par recadrage de la photo 4K, aux bonnes proportions, et plus légère (AVIF 101 Ko au lieu de 168).
- Calendrier : même avion Dalili sur la route de l'année ; il suit la pente, lève le nez en accélérant et fait demi-tour quand on revient en arrière. Clavier et lecteurs d'écran inchangés (curseur natif).
- Guides : l'ancienne fenêtre « Reçois les nouveautés » est remplacée par la fenêtre du site (une seule fenêtre d'inscription partout). Source d'inscription `blog_cta` conservée dans GA4.
- PDF (calendrier, budget, comparatif, checklist) : en-tête avec l'avion et sa route. Corrigé : le signe moins disparaissait, y compris devant l'aide de la CAF.
- Avis sur Paris et Bordeaux passés au tutoiement, comme le reste du site ; aucune information retirée.
- Dossier public `plane-parts` retiré (sources Photoshop et Illustrator, anciennes images d'avion) : le site ne l'utilisait pas. Copie conservée hors du dépôt.
- Texte d'introduction de l'accueil raccourci ; title, description, H1 et canonical inchangés. Les mots « Campus France, visa, logement, budget » restent présents dans la suite de la page.
- `/blog` : les 77 guides sont visibles avec leur miniature, une rangée par thème, et une barre pour aller droit à un thème. Tous les liens restent dans le HTML ; aucun guide retiré. Petites images préparées par `node scripts/pack-thumbnails.mjs` (à relancer après l'ajout d'une miniature).
- Fenêtre « Bientôt, Dalili dans ta poche » : s'ouvre seule, une fois par navigateur, environ 3,5 s après le premier geste et une fois le choix des cookies fait (ou ignoré 15 s). Dans un guide, seulement après la moitié de la lecture : elle ne masque jamais la page à l'arrivée depuis Google (recommandation sur les interstitiels intrusifs). Absente des pages partenaires, mentorat, contact, assistant, à propos et légales. Mentionnée dans la politique de confidentialité.
- Préchargement d'une ancienne image d'avion (77 Ko) retiré : elle n'était plus affichée nulle part.

## 2026-12-29 (6) — Corrections vues sur iPhone

- Accueil, photo de Paris : le voile clair du haut est retiré, la photo continue sous la barre de Safari au lieu de s'arrêter sur une bande bleue. À confirmer sur un iPhone récent.
- Couleur du navigateur (`theme-color`) : bleu nuit sur les pages sombres, blanc sur les pages claires.
- Flèche des liens externes dessinée : iOS remplaçait le caractère par un emoji.
- Accueil : l'avion ne touche plus le titre sur petit téléphone, ni les boutons des pays sur tablette.
- Emojis « 👉 » et « ⚠️ » retirés des pages universités, Algérie et Tunisie. Aucune information, aucun titre SEO ni aucune URL modifiés.

## 2026-12-29 (5) — Budget vérifié à la source, page Partenaires, page Mentorat
- Budget : une seule source de calcul, `lib/data/cost-of-living.ts` (Campus France, mise à jour mars 2026, et Carte des loyers 2025 de l'ANIL). Accueil, simulateur, comparateur, `/stats`, 14 guides villes, 14 guides universités, FAQ, email et PDF affichent un mois complet sans aide déduite.
- Retiré parce qu'invérifiable ou trompeur : le montant par jour après le loyer, les budgets « nets » d'aides, les lignes « T2 », « total alimentation » et « loisirs », les tableaux dont le total ne correspondait pas aux lignes, et les affirmations « moins chère de France » sans source.
- Restent des estimations Dalili, signalées comme telles : colocation et chambre chez l'habitant. Les tarifs des réseaux de transport restent à dater ville par ville.
- Titres et descriptions de partage : « la moins chère de France », « 500 €/mois », « CROUS 150 € / 200 € » et « top 5 France » retirés (Lille, Clermont-Ferrand, Rennes, Lyon 1). FAQ logement et simulateur : loyers CROUS de Campus France ; montants d'aide de la CAF non sourcés remplacés par le simulateur officiel ; lien erroné vers Trouvermonmaster remplacé par trouverunlogement.lescrous.fr.
- Accueil et email de bienvenue : l'écran « 595 € par mois » de l'app retiré, car il contredit le budget vérifié ; remplacé par l'écran des mentors et celui des documents.
- API de contenu : mêmes clés, nouvelles valeurs de budget. Prévenir l'app (`npm run check:budget`).
- Accueil sur grand écran : l'avion n'est plus coupé par le billet, le texte est remonté, le nuage ne couvre plus les pays.
- Netteté des photos : le bloc budget et le haut des pages (téléphone, tablette) chargeaient une version trop petite ; attributs `sizes` corrigés et version verticale servie sur téléphone.
- Blog : fourchettes CROUS sans source (120-450 €, 175-400 €, 200-380 €) remplacées par celles de Campus France ; tableau des aides de la CAF par ville et montants moyens d'APL retirés (invérifiables), remplacés par l'explication du calcul et le renvoi au simulateur officiel ; loyers du guide tunisien alignés sur l'ANIL 2025. Titre de `/blog/logement-crous-etudiant-etranger-demande` : « prix 175-400€/mois » retiré.
- Photos : 30 photos réencodées depuis les originaux en qualité supérieure (`scripts/pack-photo.sh`).
- Budget : ligne « Téléphone et wifi : 30 € » (décision du fondateur, 29/12/2026) à la place des 2 € de téléphone ; « Hygiène et mutuelle » reste à part, 120 €. Tous les totaux du site montent de 28 € (chambre Crous en région : 590 à 895 €, Paris : 761 à 1 141 €).
- Contrôle avant mise en ligne : 131 adresses conservées, 1 ajoutée (`/mentorat`), canonical et robots inchangés, 5 titres et 12 descriptions modifiés. Ancres des 14 pages villes rétablies. Photos de téléphone en AVIF (LCP simulé en 4G lente : Lyon 5,3 s puis 2,9 s ; Sorbonne 5,7 s puis 2,6 s).
- Mesure de départ (Search Console, 30/11 au 27/12/2026) : 1 280 clics, 126 000 impressions, position 7,6, mobile 62 % des clics, 111 pages indexées. Clics déjà en baisse depuis le 16/12, avant cette version.
- **Bilan avant mise en ligne (29/12/2026, à la place de la relecture du 06/01)** — Search Console, 30/11 au 27/12 contre les 28 jours précédents : clics 857 → 1 280, impressions 85 100 → 126 000, position 8 → 7,6. Moyenne simple des positions quotidiennes : 8,3 (30/11 au 06/12) → 7,0 (21/12 au 27/12). Baisse des clics depuis le 16/12 : les impressions passent de 8 219 (14/12) à environ 3 000 par jour, à position stable ; le moment coïncide avec la date limite du 15/12 (demande saisonnière probable, pas une perte de position).
  - Position et clics de référence : lettre de motivation 6,1 (182) ; bourses Sénégal 6 (150) ; compte bloqué 3,7 (118) ; médecine 6,6 (72) ; faculté privée 5,4 (50) ; TCF Tunisie 6,4 (49, avant 7,9) ; calendrier Campus France 6,7 (42) ; bourses Tunisie 6 (40) ; Campus France Maroc 7,8 (36, avant 8,8) ; calendrier TCF Maroc 6,1 (36) ; Campus France Sénégal 8,2 (17) ; CVEC 8,7 (2) ; frais de scolarité 7,8 (6).
  - 25 guides qui apportent le plus de clics, site en ligne contre nouvelle version : titre, description, adresse canonique, robots et H1 identiques (seules deux apostrophes deviennent courbes) ; aucun intertitre du contenu perdu, les écarts viennent des cartes « à lire aussi » et du bandeau d'inscription.
  - **Audit de cohérence du 29/12 (132 pages, 1 169 liens)** : montants d'APL par ville ou par cas retirés de 9 pages (7 fourchettes différentes, aucune sourcée ; remplacées par « à simuler sur caf.fr », les conditions depuis le 01/07/2026 restent) ; doctorat 397 → 398 € (Rennes, Grenoble) ; téléphone compté deux fois dans une réponse de la FAQ budget ; forfait mobile et mutuelle alignés sur Campus France ; date Sénégal mise à jour dans le guide médecine et pharmacie.
  - Comparaison après mise en ligne : à J+14 et J+28, mêmes pages, en positions plutôt qu'en clics.
- `/partenaires` refaite dans la direction artistique du site : l'entreprise choisit l'étape du parcours où elle intervient. Règles, étapes, FAQ et formulaire conservés.
- Nouvelle page `/mentorat` (intention « mentorat étudiant étranger en France ») et section sur l'accueil. Les règles viennent de la charte et des écrans de l'app. Aucun nombre de mentors ni date de sortie annoncé.

## 2026-12-29 (4) — Emails, PDF et photos refaites
- Tous les emails (bienvenue, budget, calendrier, comparateur, checklist, notifications à l'équipe) partagent le même gabarit, `emails/components/EmailBase.ts` : billet, photo de la ville, version texte. Le calendrier affiche la prochaine date limite officielle du pays quand elle est connue.
- Email du comparateur : les `**` visibles et les avis coupés au milieu d'une phrase ont disparu.
- Les quatre PDF (`lib/*-pdf.tsx`, `lib/ChecklistPDF.tsx`) partagent `lib/pdf/kit.tsx`. La checklist garde ses 3 pages et ses 32 démarches.
- `/api/simulateur` refuse une ville, un logement ou un niveau inconnu : aucun texte libre n'arrive dans un email.
- Photos refaites et installées : Bordeaux, Caen, Dijon, Lille, Montpellier, Nantes et Paris (accueil). Images de partage et images d'email régénérées. Dijon est en 2560 × 1440 à l'origine, les autres en 3840 × 2160. Architecture ressemblante mais générée par IA (Lille et Montpellier sur téléphone : quelques détails inexacts).

## 2026-12-29 (3) — Email de bienvenue et fenêtres moyennes
- Email de bienvenue (`emails/WaitlistEmail.ts`) refait : accents, annonce de l'application, vrais écrans, liens vers le calendrier, le budget et la checklist, désinscription visible. Objet et version texte mis à jour. Retirés : le lien vers le comparateur de villes et la mention « Gratuit - Toujours » (le premier reste sur le site, dans le pied de page).
- Pied de page des autres emails : « Tu regois » corrigé en « Tu reçois ».
- Accueil, fenêtres de 900 à 1239 px : le billet ne recouvre plus « Sénégal » et « Autre pays » ; l'avion reste posé près du billet dans les fenêtres hautes.
- Section application : les onglets restent dans la page à 900-1099 px. Le petit billet s'efface devant le pied de page.

## 2026-12-29 (photos des 15 villes et 14 universités, audit)
- Toutes les photos de villes et d'universités sont dans la nouvelle série ; panneau Universités en version verticale.
- /blog : ajout de la Côte d'Ivoire et du Cameroun dans le choix du pays et la liste (guides existants, jusque-là sous « Autres guides »).
- /blog/visa-etudiant-france-senegal-2026 : lien interne direct vers le guide carte Vitale (passait par une redirection).
- /villes/* : ancre `#logement` en double supprimée sur 5 pages.
- Architecture à refaire avant mise en ligne : Bordeaux, Caen, Lille, Montpellier, Nantes, Dijon.

## 2026-12-29 (photos des villes)
- Nouvelles photos générées par IA (étudiant au sac jaune, heure bleue) pour Paris, Lyon, Bordeaux, Caen, Lille, Marseille, Montpellier et Toulouse : page Villes, pages de ville, simulateur, image de partage. Caen avait jusque-là un simple ciel.
- Écrans tenus droits (téléphone, tablette) : version verticale ; cadrage réglé par ville dans `components/Photo.tsx`. Préparation : `scripts/pack-photo.sh`.
- Correction : entre 600 et 1 300 px, la bulle de l'assistant recouvrait « Paris » dans la liste des villes.

## 2026-12-28 (application) : inscription à la sortie de l'application
- `components/AppSignup.tsx` remplace `EmailCapture.jsx` : un bloc avant le pied de page et une fenêtre ouverte depuis la barre (« L’appli arrive »), le menu et tout lien vers `#waitlist`. L'aperçu montre quatre vrais écrans de l'application V2 (étapes, budget, papiers, Dalili ; compte de démonstration, bouton de développement retiré), rendus sur un téléphone en 3D (Blender), au-dessus de la Terre (images NASA, domaine public) : `public/images/app/`. Aucune date de sortie, aucun mentor ni avis.
- Pas de bloc sur les articles (ils ont `WaitlistCTA`), À propos (son propre formulaire), assistant, contact, partenaires et pages légales.
- Origine enregistrée : `home` sur l'accueil, `web` ailleurs, avec la page. Même route `/api/subscribe`, contrat inchangé.
- « Ma checklist » passe du bouton blanc au menu et aux liens de la barre.
- Écrans bas et téléphone couché : étape du calendrier et nom de la ville entièrement visibles.

## 2026-12-28 (suite) : un seul billet pour tout le site

- Nouveau : `components/TripDock.tsx` et `lib/trip.ts`. Pays, ville, université et budget choisis sur une page sont retenus sur les autres (navigateur du visiteur seulement, rien d'envoyé, effaçable). Le simulateur ne redemande plus ce qu'il sait déjà.
- `/calendrier` : l'année se parcourt en faisant glisser l'avion ; la liste complète des étapes reste dans le HTML, repliée par étape (`<details>`).
- `/blog` : tableau des départs par thème et par pays, tous les liens restent dans le HTML. Les vignettes de thèmes sont retirées (décor sans information).
- `/universites` : question et filtres fixes à gauche, liste à droite. La région n'est plus affichée dans la liste (elle reste sur chaque fiche et dans la recherche).
- `/simulateur` : première question dans le premier écran. Mention « 15 villes » retirée : l'outil en propose 14.
- H1, titres SEO, données structurées, FAQ et URL inchangés dans cette étape.
- Corrigé : dans le formulaire PDF des outils, le titre et l'email saisi étaient écrits en blanc sur fond clair.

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


## 2026-12-01 — Sprint 5 Écosystème + GEO (branche `seo/sprint-5-ecosysteme`)

### P0 — Parcours de l'app : dates Campus France (ECO-002)
- **Avant** : étape `campus-france` à −210 jours de l'arrivée → 03/02/2027 pour une arrivée au 01/09/2027, après toutes les dates limites officielles ; TCF, école et documents placés *après* le dossier (−300, −270, −240).
- **Après** (`lib/content/journey.ts`, `JOURNEY_VERSION` 2026-12-01) : bourses −350, TCF −340, école −325, documents −315, Campus France −300 jours ; fenêtres et textes alignés (« 9 à 10 mois avant », licence 1 close la première) ; `reviewed: false` sur les 5 étapes modifiées (relecture fondateur).
- Garantie vérifiée : pour toute arrivée du 15/08 au 30/09/2027 (`CAMPAIGN_2027.arrivalWindow`), l'étape tombe entre l'ouverture (01/10/2026) et la date limite la plus précoce (11/12/2026, Licence 1 Tunisie) ; les rappels de l'app (7 jours avant, la veille) la précèdent donc toujours.
- Champ ajouté `official` sur l'étape (`lib/content/api.ts › buildJourney`) : dates DAP / hors DAP / entretien / frais / sources par pays, `unpublished` sans date pour la Côte d'Ivoire, règles nationales, note « hors fenêtre : indicatif ». Contrat inchangé pour l'app actuelle (champ ignoré, vérifié dans `dalili-app/src/data/content.ts`).
- Calendrier officiel déplacé dans `lib/data/campus-france-calendar.json` (source unique lue par le site, l'API et le script de l'assistant), typé par le module TS existant.

### P0 — Contrat de l'API lue par l'app (ECO-001)
- `scripts/check-content-contract.mjs` + `scripts/lib/content-contract.mjs` : formes des 7 JSON et des guides du parcours (miroir des types de l'app), références (chiffres, guides, étapes, lexique), invariant des dates Campus France, clés jamais retirées (`scripts/contract/content-v1.baseline.json`, établie sur la production du 01/12/2026 : 23 étapes, 15 chiffres, 78 guides, 52 guides du parcours, 15 villes, 7 pays, 29 termes, 14 villes du budget).
- Production actuelle : formes conformes ; seuls écarts attendus (pas encore de `official`). CI : contrôle après le build (`npm run contract:check`) ; 9 tests unitaires (dont « l'ancien −210 est refusé »).

### P0 — Entretiens et procédure en Tunisie (CNT-005)
Vérifié sur les pages officielles Campus France Tunisie (Licence 1, Masters, calendrier, 01/12/2026) : candidature du 01/10 au 11/12/2026 (Licence 1) et au 18/12/2026 (masters), entretien en présentiel au plus tard le 15/03/2027 dans l'un des **3 Espaces (Tunis, Sousse, Sfax)**, 400 TND, 100 TND pour un rendez-vous manqué, 7 formations au plus.
- `campusfrance-tunisie-guide-complet-2026` : retirés « entretiens janvier-mai / octobre-décembre pour janvier », « bureau unique à Tunis », « taux d'avis favorable 80-85 % », « délais réels » non sourcés, réponse Parcoursup fausse pour la Licence 1 ; encadré « Points clés » refait et daté ; tableau officiel des dates.
- `etudier-en-france-depuis-tunisie` (page prioritaire) : retirés « Parcoursup pour la Licence 1 », calendrier « dossier en décembre-janvier, entretien mars-avril », « commence 6 mois avant », domaine `tn.campusfrance.org` (→ `tunisie.campusfrance.org`), « jusqu'à 12 établissements », « deux bureaux », frais « 230 ou 400 TND », « CEF = Campus France Obligatoire », chiffre « 25 000 étudiants » sans source.

### P0 — Calendriers dans la base de l'assistant (PRD-006)
`generate-embeddings` remplace `<CampusFranceCalendar />` et `<CampusFranceDeadlines country="…" />` par leur texte (mêmes données que l'affichage) : l'assistant voit les dates pays par pays (cas réel : date limite master Algérie non trouvée le 01/12).

### P1 — Base de l'assistant : titres périmés et ancres (PRD-005)
- Mise à jour des métadonnées des extraits inchangés (titre, URL, catégorie, cluster, date) **sans recalcul des vecteurs** ; sauvegardées et restaurables comme le reste.
- Ancres : introduction → la page ; « Points clés » → `#points-cles` (identifiant ajouté au composant `KeyFacts`).
- Tests : 21 (dont métadonnées, calendrier en texte).

### P1 — Benchmark du seuil (PRD-001b, volet recherche)
`scripts/assistant-benchmark.mjs` (lecture seule, aucun journal écrit) réutilise le vrai code (lexique, Voyage, `match_content_chunks`, classement par pays, prompt, validation des citations, coûts) ; 65 questions synthétiques (`scripts/benchmark/assistant-questions.json`) avec faits et pages attendus. `ANTHROPIC_API_KEY` absente de `.env.local` : volet génération non exécuté, 3 questions non françaises non mesurées.

| Sur 62 questions | 0,60 | 0,55 | 0,55 + plein texte |
|---|---|---|---|
| Répond, contexte contenant la réponse | 45 | 47 | 46 |
| Refus injustifié | 2 | 0 | 1 |
| Répond sans la réponse dans le contexte | 5 | 6 | 5 |
| Hors périmètre passant le seuil | 4 | 4 | 4 |
| Taux de repli | 12,9 % | 8,1 % | 11,3 % |

Seules 3 questions tombent entre 0,55 et 0,60 (formulations courtes) : V04 « tcf prix casa » (refus injustifié à 0,60), V11 (0,55 seul répondrait sans la réponse dans le contexte ; le plein texte l'évite), V12 « stage combien on est payé » (le plein texte le refuse à tort). Les sujets non couverts (CROUS Nancy, Gabon) et « immigrer au Canada » passent 0,60 : c'est la règle du prompt qui doit les refuser → à mesurer au volet génération. Latence de recherche médiane : 0,5 s. **Seuil inchangé (0,60).**

### P1 — Six pages prioritaires + Algérie (GEO-001b, données GSC 3 mois, export de l'audit)
| Page | Requêtes (impr., position) | Changements |
|---|---|---|
| médecine | « études de médecine en france » 2 431, pos 9, CTR 0,08 % | title « Études de médecine en France pour étrangers 2026-2027 : PASS, LAS, coût » (avant : « Médecine en France pour étrangers 2026 : PASS, taux de réussite et coût par fac ») ; réponse directe + Points clés (etudiant.gouv.fr 2026-2027) ; corrigé 2 902 € « en 1er et 2e cycle » → 3 950 € en 2e cycle ; retirés taux de passage 15-20 % / 17 % non sourcés ; durées sans « 6 ans pour le généraliste » |
| calendrier TCF Maroc | « calendrier tcf maroc 2026 » 225, pos 6,8 | title « Calendrier TCF Maroc 2026-2027 : sessions, prix 1 900 MAD, inscription » ; « tu as encore du temps » (rentrée 2027) → date limite Campus France Maroc 15/12/2026 ; inscription « exclusivement en ligne » ; e-mail non vérifié retiré ; Points clés (prix vérifié dans 4 villes) |
| étudier depuis la Tunisie | « études en france tunisie » 427, pos 9-10, 0 clic | title « Études en France depuis la Tunisie 2027 : Campus France, visa, budget » ; voir CNT-005 ; section compte bloqué → guide de référence |
| Campus France Algérie | « campus france algérie » 1 213, pos 8 ; « campus france hydra » 170 | title « Campus France Algérie 2027 : dates limites, inscription et entretien » ; 5 Espaces (Alger 1 rue de Tripoli, Hussein Dey — pas Hydra) au lieu de 2 adresses fausses ; frais « ~85 € » → 20 000 DZD selon la page officielle (mise à jour 07/2025, à vérifier au paiement), paiement sous 48 h |
| stage | « stage en france pour les étrangers » 57, pos 7 | plafond horaire 29,58 € → 30 € (4,50 €/h) ; seuil « 44 jours ouvrés » → plus de 2 mois ou 309e heure ; impôt sur le surplus (faux) ; temps partiel « 2,25 €/h » (faux) ; titres-restaurant selon L124-13 ; Points clés (service-public F16734, F32131) |
| étudier depuis le Cameroun | « etude en france cameroun » 36, pos 9,6 | title « Études en France depuis le Cameroun 2027 : Campus France, dates, visa » ; « commence 5 à 6 mois avant » → calendrier officiel 2027 ; Points clés et encadré des dates |
Relecture à J+28 (29/12/2026) : CTR et position de chaque page.

### P1 — Fiabilité éditoriale
- `scripts/check-claims.mjs` : 2 444 affirmations sensibles (montants, %, durées, statistiques), ~2 100 sans source à proximité ; 39 encadrés « Points clés », dont 30 sans date de relevé (→ CNT-006). Aucun chiffre des 39 encadrés ne contredit `regulatory-figures` ni le calendrier officiel.
- Centralisé : `gratificationStageHoraire` (4,50 €/h, 2026) ; `tcfMaroc` étendu à Marrakech et Fès ; `fraisCefAlgerie` en « à vérifier » (20 000 DZD non confirmé pour 2027 → l'app affiche « À vérifier » avec le lien officiel).
- Contradiction relevée : prestataire visa Tunisie (VFS Global vs TLScontact) → CNT-007.

### P2 — Écosystème
`APP-LAUNCH-STRATEGY.md` : conditions de lancement, liens profonds (fichiers `.well-known`), acquisition web → app, activation, fidélisation, ASO, mesure multiplateforme sans croisement d'identité. Aucune modification de `dalili-app`, aucune migration.

### Tests (local, 01/12/2026)
lint OK · typecheck OK · `npm test` 21/21 · build OK · `seo:check` sur le build : **134/134**, 200 × 134, 108/108 og:image, 0 page faiblement liée · `contract:check` sur le build : **contrat respecté** (23 étapes, 16 chiffres vérifiés, 53 guides du parcours, dates Campus France dans les fenêtres officielles).

### À faire après fusion (fondateur)
1. Vérification de la production (Claude), puis **dry-run final** de la synchronisation sur le code déployé : aperçu avant fusion = 69 extraits à recalculer (44 mises à jour, 25 ajouts), 18 suppressions, 789 mises à jour de métadonnées seules (titre ×281, URL ×106, date ×695) → 2 200 extraits. Écriture seulement après autorisation.
2. Volet génération du benchmark : ajouter `ANTHROPIC_API_KEY` dans `.env.local` (ou lancer le script soi-même), après la synchronisation.
3. Relire les 5 étapes du parcours marquées `reviewed: false` et la règle des dates (`ECOSYSTEM-WEB-APP.md` §5.1).
4. Côté app (son dépôt) : refaire l'instantané hors ligne (`npm run content:snapshot`) après la fusion.

## 2026-12-01 — Sprint 5 en production et synchronisation de l'assistant
**Déploiement** : PR #9 fusionnée (`7c188bc`, 12h48 ; fusion lancée avant la fin de la CI, verte ensuite sur la PR et sur `main`) ; Vercel Production `7c188bc` ; `seo-check` production **134/134**, 200 × 134, 108/108 og:image, 0 page faiblement liée ; `contract:check` sur la production : **contrat respecté** ; `journey.json` version 2026-12-01 avec les nouveaux décalages et `official` (CI : non publié) ; `figures.json` : `fraisCefAlgerie` à vérifier, gratification 4,50 €/h ; 7 pages : `#points-cles` et nouveaux titres en ligne, aucune des erreurs retirées présente.

**Synchronisation** (autorisée par le fondateur, 12h56 UTC) : instantané complet identique à la table (2 193 lignes, empreintes égales) ; dry-run final sur `main` déployé identique à l'aperçu ; sauvegarde avant écriture (851 lignes antérieures, 25 ids à insérer) ; 69 extraits recalculés (44 mises à jour, 25 ajouts), 18 suppressions, 789 mises à jour de métadonnées sans recalcul de vecteur.

**Après** :
- 2 200 extraits, 107 pages ; 858 lignes écrites, 25 insérées ; 0 vecteur invalide, 0 champ vide, 0 doublon ; **0 page à métadonnées divergentes** (47 avant) ; 0 ancre « points-clés-vérifiés » restante.
- Idempotence : nouveau dry-run = 0 changement ; restauration simulée = inverse exact (→ 2 193).
- Liens des sources : **1 222 URL distinctes, 107 pages en 200, 1 115/1 115 ancres présentes** (14 absentes avant).
- Calendriers lisibles par l'assistant : encadrés pays et tableau en texte (Algérie 22/12/2026, Côte d'Ivoire « non publié »).
- Assistant web (même moteur que l'app) : 6 questions, aucun repli, réponses justes et sourcées — master Algérie 22/12/2026 (non trouvé le matin), entretien Tunisie en présentiel à Tunis, Sousse ou Sfax avant le 15/03/2027, gratification 4,50 €/h, 2e cycle de médecine 3 950 €, Espace Campus France d'Alger à Hussein Dey, master Cameroun 01/02/2027. 6 lignes de test ajoutées au journal (12:58:19 → 12:58:46 UTC).
- Benchmark (volet recherche, mêmes 62 questions) au seuil 0,60 : réponses avec le bon contexte **45 → 48**, réponses sans la réponse dans le contexte **5 → 2** (A02, A04, V05 : dates du calendrier) ; taux de repli inchangé (12,9 %) ; la confirmation plein texte se comporte désormais comme 0,60 sur ce jeu.
- Erreurs restantes trouvées dans d'autres pages (la base reflète fidèlement le site) : adresse « 25 chemin Sfindja (Hydra) » (guide visa Algérie, témoignages), « commence 5 à 6 mois avant » (Côte d'Ivoire) → corrigées dans la branche `seo/sprint-5-suivi`, à synchroniser après fusion (nouvelle autorisation).

## 2026-12-01 — Suivi sprint 5 (branche `seo/sprint-5-suivi`)
- `visa-etudiant-france-algerie-2026` : « deux antennes, 25 chemin Sfindja, Hydra / Villa Saïd » → 5 Espaces Campus France, Alger au 1 rue de Tripoli, Hussein Dey ; « environ 85 € », délais non sourcés → dates officielles 2027, 20 000 DZD selon la page de paiement (à vérifier au paiement), entretien avant le 15/03/2027 ; encadré : 5 villes au lieu de 4.
- `etudier-france-algerien-temoignage-conseils` : adresses des anciens bureaux retirées des témoignages.
- `etudier-en-france-depuis-cote-ivoire` : « commence 5 à 6 mois avant » et délais non sourcés → calendrier 2027 non publié au 30/11/2026, règle nationale (Licence 1 au 15/12/2026), encadré des dates.
- `visa-etudiant-france-algerie-2026` (reliquats) : encadré « 5 000 DZD (environ 35 €) » et tableau récapitulatif « ~85 € » → 20 000 DZD selon la page de paiement, à vérifier (`PENDING_FIGURES.fraisCefAlgerie`) ; un seul montant dans la page.
- `/pays/etudier-en-france-depuis-algerie` : FAQ (JSON-LD) « 25 chemin Sfindja… environ 85 € », contacts « 25 chemin Sfindja / Villa Saïd » et calendrier « Décembre–Janvier : compléter le dossier » (après les dates limites) → dates limites 15/12 et 22/12/2026, entretien avant le 15/03/2027, 5 Espaces Campus France, Alger au 1 rue de Tripoli (Hussein Dey), 20 000 DZD à vérifier ; numéro de téléphone non vérifié retiré. Données : `lib/data/campus-france-calendar.json`.

## 2026-12-01 — Suivi sprint 5 en production · miniatures de 5 guides (branche `seo/sprint-5-miniatures`)
**Production (PR #10, `acfa40f`)** : CI de `main` et Vercel Production au vert ; les 4 pages corrigées répondent en 200 sur dalili.study, sans « Sfindja » ni « 85 € », avec « 1 rue de Tripoli » et les dates limites 2027 ; `seo-check` production **134/134**, 108/108 og:image ; `contract:check` production : contrat respecté.

**Dry-run de synchronisation de l'assistant** (lecture seule, sur `main` déployé) : 2 194 extraits inchangés, 6 à recalculer (5 mises à jour, 1 ajout), 1 suppression, 38 mises à jour de métadonnées seules (`updated_date`) → 2 200 extraits. Pages : `etudier-en-france-depuis-cote-ivoire`, `etudier-france-algerien-temoignage-conseils`, `visa-etudiant-france-algerie-2026`. La page `/pays/etudier-en-france-depuis-algerie` (TSX) n'est pas dans la base de l'assistant. Écriture en attente d'autorisation.

**Miniatures** : les 5 articles qui n'en avaient pas (CVEC, mineur de 17 ans, apostille, bourse complète ou partielle, villes les moins chères) reçoivent les visuels fournis par le fondateur.
- PNG 1672×941 (~1,9 Mo) → WebP 1600×900 (`cwebp -q 82 -m 6 -sharp_yuv -metadata none -resize 1600 900`) : 106 à 124 Ko (−94 %), texte net à 100 %. Originaux conservés hors dépôt.
- `ogImage` et `thumbnail` dans le frontmatter, à la même place que dans les 72 autres articles ; flous 16×9 WebP ajoutés dans `lib/blur-data.ts`.
- Montant affiché sur la miniature CVEC (105 €) identique à `lib/data/regulatory-figures.ts` et à l'article.
- Tests : lint, typecheck, tests 21/21, build (242 pages). Build servi en local : 5 pages en 200, couverture via `next/image` (AVIF 50–62 Ko, WebP, repli JPEG sans AVIF/WebP), `image` du JSON-LD → WebP en 200, 5 cartes de la grille `/blog` chargées ; `seo-check` local 134/134 ; `contract:check` local respecté ; dry-run identique avant et après (les miniatures ne changent pas la base de l'assistant) ; contrôle visuel dans Chrome à 1440 px et 583 px (largeur minimale de la fenêtre), sans débordement.
- App : l'API de contenu (`GuideSummary`) n'expose aucune image et l'app n'affiche pas d'image de guide → aucun effet ; le WebP est lu nativement par `expo-image` si un champ est ajouté un jour (ECO-005).

**Mise en production (PR #11, `cdf1943`)** : préproduction Vercel puis CI en échec sur `next/font` (Google Fonts refuse par intermittence les serveurs de build ; même commit vert ailleurs), relancées avec succès ; Vercel Production OK ; 5 pages en 200 sur dalili.study (AVIF 36–41 Ko) ; `seo-check` production 134/134 ; CI de `main` en échec sur la même cause, relancée avec succès.

## 2026-12-01 — PERF-004 : polices hébergées dans le dépôt (branche `seo/sprint-5-polices`)
- **Problème** : 3 des 5 derniers builds (Vercel préproduction, CI ×2) échouaient dans `next/font/google` (« request to fonts.googleapis.com failed »), le build dépendant de Google à chaque déploiement.
- **Changement** : `app/fonts.ts` (`next/font/local`) + `app/fonts/*.woff2` (6 fichiers, 173 Ko) ; `app/layout.tsx` n'importe plus `next/font/google` ; `app/globals.css` compose `--font-montserrat`, `--font-bebas`, `--font-dm-sans` (latin, puis latin étendu, puis police de secours Arial aux métriques identiques). Licence SIL OFL 1.1 lue dans chaque fichier (`app/fonts/README.md`).
- **Rendu identique** : fichiers identiques octet pour octet à ceux servis en production (SHA-256), mêmes plages Unicode (vérifiées caractère pour caractère), mêmes graisses, `display: optional`, 3 fichiers latin préchargés comme avant, cache `immutable` d'un an. Cyrillique et vietnamien de Montserrat non repris : aucun caractère du site n'en dépend (balayage de `content/`, `app/`, `components/`, `lib/` ; seuls « ᵉ » et « ʳ » ont besoin du latin étendu, conservé).
- **Tests** : lint, typecheck, tests 21/21 ; build **réussi avec le réseau sortant coupé** (proxy fermé) ; Chrome 1440 px, production contre build local : dimensions identiques au centième de pixel sur 60 éléments (`/blog/reforme-apl-etudiant-etranger-2026`, dont « 2ᵉ » servi par le latin étendu de DM Sans comme en production) et 120 éléments (accueil) ; `contract:check` local respecté ; `seo-check` local 134 pages en 200, 1 à 2 og:image en « fetch failed » selon le passage, sur des pages différentes à chaque fois et en 200 une par une (charge locale, PERF-002 ; images sans les polices du site).
- **En production (PR #12, `905fa07`)** : Vercel Production et CI de `main` au vert, sans appel à Google Fonts ; les 3 fichiers préchargés sur dalili.study sont identiques à `app/fonts/*-latin.woff2`, anciennes déclarations Google absentes ; dimensions identiques à celles mesurées avant le changement (article : 60 éléments, accueil : 120) ; `seo-check` production 134/134, 108/108 og:image ; `contract:check` respecté.
- Commit `b943aa9` poussé directement sur `main` après la fusion (hors PR) : source exacte du repas Crous à 1 € dans `lib/data/regulatory-figures.ts` (lien et libellé seulement, valeur et clés inchangées) ; lien officiel en 200, CI verte, contrat de l'app respecté.

## 2026-12-01 — Synchronisation de l'assistant (suivi sprint 5) et benchmark
**Synchronisation** (autorisée par le fondateur) sur `main` à `b943aa9` : instantané complet avant écriture (2 200 lignes, 107 pages, 0 sans vecteur) ; dry-run identique à celui présenté ; sauvegarde de la synchronisation (44 lignes antérieures, 1 id à insérer) ; 6 extraits recalculés (5 mises à jour, 1 ajout), 1 suppression, 38 dates mises à jour (Côte d'Ivoire, témoignages algériens, guide visa Algérie).

**Après** : 2 200 extraits, 107 pages ; 0 vecteur manquant, 0 champ vide, 0 doublon ; 0 « Sfindja » dans toute la base, 0 « 85 € » dans les pages Algérie, 0 « 5 à 6 mois avant » ; « rue de Tripoli » dans 4 extraits ; section « Calendrier : quand commencer depuis la Côte d'Ivoire » présente ; 44 lignes touchées comme prévu. Nouveau dry-run : 0 changement. Restauration simulée : inverse exact (43 lignes réécrites, 1 réinsérée, 1 supprimée), rien écrit. Aucune question posée à l'assistant en production (journal `assistant_queries` intact).

**Benchmark** (`scripts/assistant-benchmark.mjs`, lecture seule, aucun écrit dans `assistant_queries`) :
- Premier passage en recherche seule : `ANTHROPIC_API_KEY` absente (ligne de `.env.local` sans nom de variable ; nom ajouté par Claude à la demande du fondateur, sans lecture des valeurs). Résultats inchangés par la synchronisation : 0,60 → 48 réponses avec le bon contexte, 2 sans, repli 12,9 %.
- **Passage complet, recherche + génération** (`claude-haiku-4-5`, 65 questions dont 3 non francophones, 0,24 $, latence médiane 5,4 s) :

| Stratégie | Bonnes | Incorrectes ou incomplètes | Hors périmètre passées | Refus légitimes | Refus injustifiés | Repli |
|---|---|---|---|---|---|---|
| 0,60 (production) | 47 | 6 | 4 | 5 | 3 | 12,3 % |
| 0,55 | 49 | 7 | 4 | 5 | 0 | 7,7 % |
| 0,55 + plein texte | = 0,60 | | | | | |

- Lecture des réponses : seules 3 questions changent entre 0,60 et 0,55, toutes des formulations familières (« tcf prix casa », « stage combien on est payé », compte bloqué « rdv ou formulaire ») : 2 bonnes réponses, 1 juste sur le fond mais classée incomplète (date du 1er août 2026 non citée). Les 4 questions hors périmètre passent le seuil dans les deux cas, mais le modèle répond « Je n'ai pas cette information » et renvoie aux sources officielles : aucune invention. Les montants « absents des extraits » sont des calculs justes (3 950 € + 105 € ; 877,50 € × 12). D08 (Côte d'Ivoire non publié) est juste, la correction automatique est trop stricte.
- Causes de contenu trouvées : frais CEF Liban « environ 100 à 120 $ » sans source (CNT-011) ; délai de renouvellement du titre de séjour contradictoire entre trois guides (CNT-012).
- **Recommandation** : passer à 0,55 (`ASSISTANT_RELEVANCE_THRESHOLD`, Vercel Production, site et app), abandonner la variante plein texte. Seuil maintenu à 0,60 jusqu'à la décision du fondateur. Détail : `.seo-private/benchmarks/assistant-2026-12-01.json`.

## 2026-12-01 — Seuil de l'assistant à 0,55 (branche `seo/sprint-6-assistant-contenu`)
- **Décision** : passage validé par le fondateur le 01/12/2026 après le benchmark PRD-001c.
- **Changement** : `DEFAULT_RELEVANCE_THRESHOLD` 0,6 → 0,55 dans `lib/assistant/answer.ts` (commentaire daté), dans le code plutôt que par la variable Vercel : tracé dans Git, vérifié par la CI, identique pour le site (`/api/assistant`) et l'app (`/api/v1/assistant`). La page des variables Vercel n'a pas été ouverte (écran de configuration 2FA du compte, laissé au fondateur) : si `ASSISTANT_RELEVANCE_THRESHOLD` y est défini, il prime et doit être supprimé ou passé à 0.55.
- **Vérifié** : sans variable, le seuil calculé vaut 0,55 ; une valeur hors bornes (0,3) est ignorée (0,55) ; lint, typecheck, tests 21/21, `check-assistant` ; aucune hypothèse de seuil côté app (lecture seule de `dalili-app/src`). `CLAUDE.md` et l'en-tête du benchmark mis à jour.

## 2026-12-01 — Corrections sourcées : Liban, Tunisie, titre de séjour (même branche)
Sources consultées le 01/12/2026 : pages des procédures DAP et hors DAP de liban.campusfrance.org ; france-visas.gouv.fr, page Tunisie (lue dans Chrome, refus 403 aux requêtes automatiques) ; service-public.gouv.fr F2231 (« vérifié le 01 décembre 2026 ») et F35799.
- **CNT-011 Liban** : « environ 100 à 120 $, payables en USD », « non remboursables » (sans source) → **320 €** de frais de validation de dossier, rentrée 2027/2028 (procédures DAP et hors DAP) ; modalités de paiement renvoyées à l'Espace Campus France. Pages : `campus-france-liban-procedure-2026` (description, extrait, intro, Points clés, étape 4, calendrier, FAQ), `etudier-en-france-depuis-liban-guide-2026` (Points clés, encadré, tableau, FAQ), `bourses-etudiants-libanais-france-2026`. Chiffre centralisé : `fraisCefLiban` dans `lib/data/regulatory-figures.ts` ; ajouté à l'étape `campus-france` du parcours de l'app (`journey.ts`, pays LB, ajout seulement).
- **CNT-007 Tunisie** : « VFS Global, vfsglobal.com/france/tunisia » → **TLScontact, centres de Tunis et de Sfax**, rendez-vous uniquement en ligne, frais de service de base 28 €, paiement en espèces et en dinars au dépôt, consulat seul décisionnaire, mise en garde contre les intermédiaires. Pages : `visa-etudiant-france-tunisie-2026` (20 mentions, description, Points clés datés), `compte-bloque-visa-etudiant-france-guide` (sections Tunisie).
- **CNT-012 Titre de séjour** : règle officielle « au plus tôt 4 mois et au plus tard 2 mois avant la fin de validité », en ligne sur l'ANEF ; 180 € de droit de régularisation hors délai. Corrigés : « 2 mois avant » (guide OFII, FAQ visa, FAQ arrivée), « 2 à 3 mois » (FAQ arrivée), « 2 à 4 mois… en préfecture » (`visa-etudiant-france-tout-savoir-avant-partir`), guide renouvellement (règle + conseil 4 mois). Les « 3 mois avant » des pages villes et universités sont dans la fenêtre : inchangés.
- **Autres erreurs trouvées en route** : adresse `anef.interieur.gouv.fr` (domaine injoignable) ×4 dans les FAQ → `administration-etrangers-en-france.interieur.gouv.fr` ; FAQ visa « la validation est gratuite » → taxe de 100 € (F2231).
- **Tests** : lint, typecheck, tests 21/21, `check-assistant`, build (242 pages) ; build servi en local : 9 pages en 200, 0 « VFS » dans les passages Tunisie, 0 « 100 à 120 $ », 0 `anef.interieur.gouv.fr` ; `contract:check` local respecté (17 chiffres vérifiés, `fraisCefLiban` dans `figures.json`, étape `campus-france` avec MA/TN/LB/DZ) ; `seo-check` local 134/134. `check-claims` : affirmations sans source stables ou en baisse (Tunisie 11 → 10, Liban guide 9 → 8, Liban procédure 5 → 5, renouvellement 5 → 5) pour plus de faits sourcés.
- **Dry-run de l'assistant** (lecture seule, contenu de la branche contre la base) : 30 extraits à recalculer (27 mises à jour, 3 ajouts), 3 suppressions, 140 dates → 2 200 extraits, 8 pages. À synchroniser après fusion, sur autorisation.
- **Pour le fondateur** : étape `renouvellement` du parcours de l'app (`reviewed: false`) : `offsetDays: 300` place le rappel environ 65 jours avant la fin d'un visa d'un an, au bout de la fenêtre légale ; un rappel vers 4 mois avant (≈ 245 jours) laisserait toute la fenêtre. Non modifié (rappels de l'app, relecture du fondateur).
- **En production (PR #15, `496b1c6`)** : Vercel Production et CI de `main` au vert ; 9 pages en 200 sur dalili.study, 0 « VFS » dans le guide Tunisie, 0 « 100 à 120 $ », 0 `anef.interieur.gouv.fr`, 0 « validation est gratuite », « 320 € » et « au plus tôt 4 mois » présents ; `contract:check` production respecté (17 chiffres, `fraisCefLiban` = 320 €) ; `seo-check` production 134/134, 108/108 og:image. Dry-run final sur le code déployé : identique (30 / 3 / 140), en attente d'autorisation.

## 2026-12-01 — Miniature de l'article calendrier Campus France (livrée avec la branche `seo/sprint-6-qualite`)
- CNT-010 : `campus-france-calendrier-2026-2027` recevait une carte vide dans `/blog`. Visuel fourni par le fondateur (PNG 1672×941, 1 965 Ko) → WebP 1600×900, 125 Ko (même réglage `cwebp` que les 5 miniatures du 01/12) ; `ogImage` et `thumbnail` dans le frontmatter ; flou 16×9 dans `lib/blur-data.ts`. Aucune date sur le visuel (pas de risque de contradiction avec le calendrier officiel).
- À noter : le visuel reproduit le logo officiel de Campus France sur un livret ; décision du fondateur sur une version sans logo (risque de laisser croire à un lien officiel).
- Tests : lint, typecheck, tests 21/21, build ; build servi en local : page en 200, couverture et `image` JSON-LD sur le WebP, AVIF 49 Ko, carte présente dans `/blog`, calendrier officiel toujours affiché ; rendu vérifié dans Chrome (1440 px). Dry-run de l'assistant inchangé (la miniature ne touche pas la base).

## 2026-12-01 — Ressources 891,80 €/mois et SMIC 12,51 €, PERF-003, relecture du parcours (branche `seo/sprint-6-qualite`)
**Constat (CNT-006, revérification à la source)** : service-public.gouv.fr F2231, « vérifié le 01 décembre 2026 », exige désormais des « ressources mensuelles au moins égales à 891,8 € » ; F2300 : SMIC 12,51 €/h, 1 897,35 € brut/mois ; Legifrance : décret n° 2026-1082 du 25 novembre 2026 (JORF du 26/11/2026), « à compter du 1er décembre 2026 ». 891,80 € = 47 % de 1 897,35 €. Le site, l'app et l'assistant affichaient 877,50 € et 12,31 €.
- `regulatory-figures.ts` : `compteBloqueMensuel` 877,50 € clos au 30/11/2026, nouveau palier 891,80 € au 01/12/2026 ; `smicHoraire` 12,51 € au 01/12/2026 (sources datées). `figures.json` (app) : 891,80 €/mois, 12,51 €/h.
- Contenu : 37 fichiers (blog, villes, `app/pays`, FAQ, `/stats`) ; montant actuel 891,80 €/mois « depuis le 1er décembre 2026 », historique daté conservé (877,50 € d'août à novembre 2026, 615 € avant) ; ≈ 10 702 €/an au lieu de ≈ 10 530 € ; méta-descriptions raccourcies au montant actuel ; guide compte bloqué : nouvelle ligne du tableau, encadré à source datée (F2231, F2300, décrets n° 2026-526 et n° 2026-1082). Conseil « idéalement 800 à 1 000 €/mois » (sous le minimum légal) retiré du guide Algérie.
- SMIC : 12 mentions dans 9 fichiers et calculs dérivés refaits (alternance : 9 taux horaires, 1 005,60 € et 1 157,38 € par mois ; jobs à 15, 18 et 20 h/semaine ; 640 h).
- Parcours : étape `ressources` (« le montant exigé suit le SMIC : il a encore augmenté le 1er décembre 2026 »), sans montant écrit en dur.

**PERF-003** : 48 miniatures PNG référencées → WebP 1600 px de large (`cwebp -q 82 -m 6 -sharp_yuv`, proportions conservées), 83,2 Mo → 4,7 Mo (−94 %), 49 articles mis à jour, 48 flous de chargement réels (17 anciennes clés PNG retirées), PNG supprimés (récupérables par Git) ; `public/images/blog` : 94 Mo → 19 Mo. Redirection permanente `.png` → `.webp` générée dans `next.config.mjs` à partir des WebP présents (77 règles ; un PNG encore présent n'est jamais redirigé). Couverture d'article : `sizes` 780 px → 900 px (largeur réelle). 5 PNG non référencés laissés en place (4 « ChatGPT Image… », `visa-etudiant-france-senegal-procedure.png`) : décision du fondateur. Oubli corrigé le 02/12/2026 : la carte « Carte Vitale » de l'accueil (`components/BlogPreviewSection.jsx`) pointait encore vers le `.png` supprimé ; `next/image` ne suit pas la redirection, l'image aurait été cassée → `.webp`. Aucune autre référence `.png` vers `images/blog` dans le code.

**Contrôle du 02/12/2026** (même arbre, après la correction de l'accueil) : lint, typecheck, tests 21/21, build 242 pages ; build servi en local : `contract:check` respecté, miniature de l'accueil en 200 (l'ancien `.png` donnait 400 dans `/_next/image`). `seo-check` : og:image en échec ponctuel sous charge (2 pages au premier passage, 1 autre au second, aucune modifiée par la branche), chacune en 200 isolément en 1,2 à 7 s → PERF-002, pas une régression.

**Relecture du parcours de l'app** (demandée par le fondateur) : 10 étapes `reviewed: false` relues contre les guides sourcés du site et service-public ; corrigées : `bourses` (dates limites sans durée inventée), `tcf` (dispenses mentionnées), `ressources` (motif de refus, montant qui suit le SMIC), `renouvellement` (`offsetDays` 300 → 250 : à 300, les rappels J-7 et veille tombaient après la date limite légale si le visa commence deux semaines avant l'arrivée ; fenêtre « Entre 4 et 2 mois avant la fin de ton visa »). 23/23 étapes `reviewed: true` (le champ n'est pas lu par l'app). `JOURNEY_VERSION` inchangé : l'app recharge le contenu une fois par jour, indépendamment de la version.

**Tests** : lint, typecheck, tests 21/21, `check-assistant`, build (242 pages) ; build servi en local : `contract:check` respecté, `figures.json` 891,80 €/mois et 12,51 €/h, `journey.json` renouvellement 250 et 23/23 relues, `.png` → 308 vers `.webp`, PNG non converti toujours servi, pages en 200 ; `seo-check` local 134/134, 108/108 og:image. `check-claims` : encadré du compte bloqué « source datée » ; 30 encadrés restent à dater.

**Dry-run de l'assistant** (lecture seule, contenu de la branche, PR #15 comprise) : 108 extraits à recalculer (101 mises à jour, 7 ajouts), 7 suppressions, 116 dates → 2 200 extraits, 34 pages. À synchroniser après fusion, sur autorisation.

## 2026-12-02 — Clôture du sprint 6 : production, base de l'assistant, PNG inutilisés (branche `seo/sprint-6-cloture`)
- **En production (PR #16, `da300ee`)** : CI de `main` et Vercel Production au vert ; `contract:check` production respecté (`compteBloqueMensuel.current` = 891,80 €, `smicHoraire.current` = 12,51 € ; 877,50 € et 12,31 € seulement dans les paliers historiques) ; `journey.json` : renouvellement à 250 jours, 23/23 étapes relues ; miniature Carte Vitale de l'accueil en `.webp` (optimiseur d'images en 200) ; `.png` → 308 vers `.webp` ; 6 pages contrôlées en 200 avec les nouveaux montants, 0 « 12,31 » ; `seo-check` production **134/134**, 108/108 og:image, 0 erreur (les échecs ponctuels vus en local ne se reproduisent pas en production).
- **Base de l'assistant** : synchronisée par le fondateur le 02/12 (PR #15 + #16 : 108 extraits, 7 suppressions, 116 dates). Contrôle après synchronisation : dry-run 2 200 extraits inchangés, 0 à recalculer. Instantané en lecture seule (`embeddings:backup export`, `.seo-private/`) : 2 200 lignes, 107 pages = les 107 pages du contenu (0 orpheline, 0 absente), embeddings tous présents (1 024 dimensions), 0 extrait vide ou trop court, 0 doublon (page, titre de section) ; 1 115 ancres de sources toutes présentes dans les pages de production (107 pages en 200) ; 0 « 100 à 120 $ », 0 « 12,31 », « VFS » seulement hors passage Tunisie ou en mention générique. 8 réponses de FAQ identiques mot pour mot entre guides pays (choix éditorial, chaque extrait garde sa page) → KB-001.
- **Réponses réelles** (route publique `/api/assistant` en production, utilisée par le site et par l'app en mode démonstration ; 6 questions journalisées dans `assistant_queries`, canal `site`) : ressources → 891,80 € depuis le 01/12/2026 avec l'historique ; frais Campus France Liban → 320 € ; dépôt du visa en Tunisie → TLScontact Tunis et Sfax ; renouvellement → au plus tôt 4 mois, au plus tard 2 mois avant ; SMIC → 12,51 €/h ; date limite Maroc → 15/12/2026 à 23 h 59 (conforme à `campus-france-calendar.json`). Sources citées sur les bonnes pages. La route de l'app (`/api/v1/assistant`, compte requis) partage le même cerveau ; son filtrage par pays est couvert par `check-assistant` (vert) ; test sur un vrai compte : par le fondateur depuis l'app.
- **Correction** : le guide compte bloqué disait encore « Le montant de 877,50 € est calculé sur la base du SMIC… » (encadré de fin) → « Le montant de 891,80 € s'applique depuis le 1er décembre 2026, après la revalorisation du SMIC (877,50 € d'août à novembre 2026)… ». Dry-run : 1 extrait à recalculer, à synchroniser après fusion.
- **5 PNG inutilisés supprimés** (décision du fondateur, après vérification) : 4 « ChatGPT Image 22 juin 2026… » jamais référencés (dépôt, historique Git, app mobile, exports GSC / GA4 / audit) ; `visa-etudiant-france-senegal-procedure.png`, ancienne miniature et og:image de l'article fusionné le 04/07/2026 → redirection permanente vers `senegal-visa.webp` (miniature actuelle de l'article) dans `next.config.mjs`, pour les anciens partages.
- CNT-010 : visuel actuel conservé temporairement ; version sans logo officiel à fournir par le fondateur (CNT-010b).
- **Tests** : lint, typecheck, tests 21/21, build 242 pages ; build servi en local : ancien PNG → 308 vers `senegal-visa.webp` (200), redirections PERF-003 intactes, guide compte bloqué en 200 avec la nouvelle phrase, `contract:check` respecté.

## 2026-12-02 — Sprint 7 : GRO-001 à GRO-005, GRO-010, diagnostic BUG-001 (branche `seo/sprint-7-croissance`)

Faits relevés le 02/12/2026 sur les sites officiels : Institut français de Tunisie (pages TCF), tunisie / maroc / senegal.campusfrance.org (certifications, entretien, frais, soumission et paiement, procédure pré-consulaire, calendrier 2027-2028, FAQ, antennes, Espaces), campusfrance.org (procédure Études en France). Dates d'épreuve, validité du TCF et dates limites de candidature sont traitées séparément sur chaque page.

| ID | Page | Title avant → après | Meta avant → après |
|---|---|---|---|
| GRO-003 | `/blog/tcf-tunisie-centres-dates-2026` | « TCF Tunisie 2026 : centres agréés, dates et préparation » → « TCF Tunisie : prix 2026-2027, centres et dates de session » | « …centres à Tunis, Sfax et Sousse, prix en TND, dates de session, scores requis… » → « TCF en Tunisie : 335 DT, ou 555 DT avec l'expression écrite exigée pour la DAP (Institut français, relevé le 02/12/2026). Pôles, sessions, résultats, dispenses. » |
| GRO-002 | `/blog/campusfrance-senegal-guide-inscription-dakar` | « Campus France Sénégal 2026 : dossier CEF, contact Dakar » → « Campus France Sénégal 2027 : inscription, frais, contact » | « Adresse et contact Campus France Dakar, dossier CEF… » → « Rentrée 2027 : calendrier officiel, frais de dossier (85 000 FCFA), 4 antennes et contact de Campus France Sénégal, vérifiés le 02/12/2026. » |
| GRO-001 | `/blog/campusfrance-maroc-guide-complet` | « Campus France Maroc 2026 : inscription, les 5 questions posées en entretien et comment y répondre » (111 car.) → « Campus France Maroc 2027 : inscription, frais et entretien » | « …Taux de succès, dossier parfait. Guide à jour. » → « Frais de 1 900 Dhs, dates limites de la rentrée 2027, procédure pré-consulaire et questions d'entretien, vérifiés sur le site de Campus France Maroc. » |
| GRO-004 | `/blog/lettre-motivation-campus-france-exemple-2026` | « Lettre de motivation Campus France 2026 : 3 exemples qui obtiennent un avis favorable » → « Lettre de motivation Campus France : 5 exemples par cursus » | « …Validé par d'anciens jurés Campus France. » (invérifiable) → « Structure en 4 parties et 5 exemples commentés (licence, master, santé, école, réorientation), construits sur ce que l'entretien Campus France évalue. » |
| GRO-005 | `/blog/frais-scolarite-universite-france-etudiant-etranger-2026` | « CVEC + frais de scolarité 2026 : montants par université » → « Frais de scolarité en France 2026-2027 : étudiants hors UE » | « CVEC 2026 : 105 €. Frais de scolarité hors UE… » → « Hors UE en 2026-2027 : licence 2 902 €, master 3 950 € par an (Campus France). Exonérations plafonnées à 30 %, frais par université et en école. » |

- **TCF Tunisie (GRO-003)** : encadré, tableau des prix et FAQ réécrits à partir de l'Institut français de Tunisie (335 / 220 / 555 / 625 / 880 DT, 8 pôles, résultats en 5 semaines environ, 30 jours entre deux sessions, paiement). Section « Quel TCF demande Campus France Tunisie ? » (TCF pour la DAP avec expression écrite pour la L1, PASS, L.AS, ENA ; dispenses ; convocation ou résultats provisoires acceptés). Section « Combien de temps le TCF est-il valable ? » : moins de 2 ans au dépôt selon Campus France Maroc, Campus France Tunisie muet → renvoi vers l'Espace. Erreurs corrigées : « 150-180 TND », centres Alliance française, « une fois par mois », « TCF pas systématiquement exigé ». Conseils de préparation conservés. Chiffres ajoutés à `regulatory-figures.ts` (ajout seul) : `tcfTunisie` (335 TND), `tcfTunisieExpressionEcrite` (555 TND).
- **Sénégal (GRO-002)** : calendrier officiel de la rentrée 2027 (dépôt 01/10-15/12/2026, paiement jusqu'au 19/12, formations non connectées 01/04-15/07/2027, visa 15/05-27/08/2027) + `CampusFranceDeadlines` ; section « Après le 15 décembre » (pas de dérogation, d'après la FAQ officielle) ; « Contacter Campus France Sénégal » (4 antennes, formulaire ; ni téléphone, ni email, ni horaires publiés). Erreurs corrigées : adresse « 2, place de l'Indépendance » et téléphone « +221 33 889 44 20 » (introuvables sur le site officiel), « 70 € / 46 000 XOF » → 85 000 FCFA (FAQ mise à jour le 30/09/2025 ; montant non rattaché explicitement à 2027 → `PENDING_FIGURES.fraisCefSenegal`), « pas d'antenne régionale », « 2 à 4 semaines », « 20 à 30 minutes ».
- **Maroc (GRO-001)** : réponse directe en tête, encadré sourcé (frais, date limite 15/12/2026 23h59, certification, non-traitement sans paiement, pré-consulaire), section « Frais et date limite », section « Après le 15 décembre » (réponses des établissements au 30/04/2027, choix au 31/05/2027, hors plateforme, pré-consulaire, rentrée 2028), 2 questions de FAQ. Erreurs corrigées : « taux d'avis favorable 85 % » et délais non sourcés retirés ; adresses des Espaces de Casablanca (« 121 avenue Hassan II » → 123, bd Mohamed Zerktouni) et de Rabat (« 1 rue Abou Inane » → 2, rue Al Yanboua), avec horaires officiels ; « EduFrance » → Études en France.
- **Lettre de motivation (GRO-004)** : diagnostic d'indexation ci-dessous ; contenu réécrit sur les critères officiels de l'entretien (Campus France Tunisie : « la pertinence et la solidité de votre projet avec votre cursus antérieur », environ 20 minutes, retranscription transmise aux établissements) ; aucune longueur officielle (dite comme telle) ; 5 exemples avec passages à compléter au lieu d'affirmations invérifiables sur des établissements réels ; checklist ; section « Après la date limite » ; liens vers les 6 guides pays.
- **CVEC / frais (GRO-005)** : section CVEC de la page frais réduite à 2 phrases + lien vers le guide CVEC ; 2 questions CVEC de la FAQ remplacées par une seule question de renvoi (le guide CVEC garde l'intention CVEC, conformément au mapping).
- **Maillage (GRO-010)** : 10 liens contextuels ajoutés dans des phrases existantes (aucun bloc ajouté, ancres descriptives) — guide CVEC ← budget Sénégal, coût médecine, école privée vs université, faculté de médecine privée, visa Sénégal ; TCF Tunisie ← guide Campus France Tunisie, étudier depuis la Tunisie ; lettre ← Campus France Algérie, refus de visa ; guide Maroc ← médecine depuis le Maroc. S'y ajoutent les liens posés dans les pages réécrites (Maroc et Sénégal → lettre et calendrier, lettre → 6 guides pays, frais → CVEC ×3, TCF Tunisie → 3 pages Tunisie). Corrections faites au passage : « attestation de français si tu en as une » (guide Tunisie) et « test de français si ta formation l'exige » (étudier depuis la Tunisie) → certification obligatoire sauf dispense.

### Diagnostic d'indexation — lettre de motivation (GRO-004)
- **Exclu** : page en 200, canonical vers elle-même, `index, follow`, présente dans le sitemap, non bloquée par robots.txt, duplication interne ≤ 1 %.
- **Cause probable (hypothèse)** : contenu daté (21/06/2026, « 2026 » dans le titre, aucune mise à jour), promesse invérifiable dans le titre et la meta, peu de signaux internes (liens surtout en fin d'article, aucun depuis les pages à trafic). Inspection d'URL GSC non faite (navigateur indisponible) : à faire par le fondateur avant et après la demande d'indexation.

### BUG-001 — conclusion : manque de trafic, pas de panne
- **Observé** : `/calendrier` 12 vues (10 utilisateurs) et 4 entrées en 3 mois ; `/comparer` 29 vues (8 utilisateurs) ; `/simulateur` 55 vues (37 utilisateurs), qui produit encore des inscriptions (dernière le 23/11). Les trois routes partagent la même écriture `waitlist` et le même envoi Resend. Validation côté serveur correcte (400 sur email invalide), PDF du calendrier généré 16/16 en local (sans écrire en production). Événements GA4 `waitlist_signup` seulement depuis le 30/11 : pas d'historique GA4.
- **Conclusion** : avec une dizaine de visiteurs, l'absence d'inscription est cohérente ; le formulaire et le suivi fonctionnent. Le volume, lui, est un problème d'acquisition (GRO-009 : `/calendrier` « explorée, non indexée »).
- **Constats annexes, à présenter avant toute refonte (non appliqués)** : formulaire affiché seulement après 3 étapes ; erreurs signalées par `alert()` ; email et contenu du message écrits dans les journaux serveur (routes calendrier, simulateur, comparateur) ; champ `source` écrasé par l'upsert, ce qui fausse l'attribution par outil.

### Mesure de départ (relecture le 06/01/2027)
**Données observées** (GSC 3 mois et 28 jours au 30/11/2026, onglets 2, 3 et 14 de l'audit ; Aperçus IA testés le 30/11, navigateur connecté donc résultats personnalisés) :

| Page | Clics 3 m | Impr. 3 m | CTR | Pos. | Clics 28 j (préc.) | Indexation | Aperçu IA (requête testée) |
|---|---|---|---|---|---|---|---|
| TCF Tunisie | 169 | 9 152 | 1,85 % | 6,8 | 11 (49) | indexée | « tcf tunisie prix 2026 » : Dalili cité, pos. 3 |
| Campus France Sénégal | 67 | 36 734 | 0,18 % | 8,3 | 26 (30) | indexée | « campus france sénégal inscription » : cité, pos. 5 |
| Campus France Maroc | 22 | 12 749 | 0,17 % | 8,7 | 10 (5) | indexée | « campus france maroc 2026 » : cité, pos. 3 |
| Lettre de motivation | 1 | 20 | — | 7,8 | 0 (0) | explorée, non indexée | « lettre de motivation campus france exemple » : absent du top 10 |
| Frais de scolarité | 21 | 6 902 | 0,30 % | 7,8 | 12 (5) | indexée | « frais de scolarité université france étudiant étranger 2026 » : absent |
| Guide CVEC | 0 | 0 | — | — | 0 (0) | inconnue (aucune impression) | « cvec 2026 montant » : Dalili cité, pos. 3 |

Conversions : `waitlist_signup` par page suivi depuis le 30/11/2026 (base 0) ; liste d'attente : 76 inscrits au 02/12/2026.

**Groupe témoin** (pages non modifiées, même saison) : `calendrier-tcf-maroc-2026-dates-sessions` (91 clics 3 m, 19 sur 28 j, préc. 37), `tcf-senegal-dakar-guide-2026` (95 ; 20, préc. 31), `visa-etudiant-france-maroc-2026` (15 ; 3, préc. 1), `delf-dalf-vs-tcf-etudiant-etranger-france` (9 ; 3, préc. 2). Le recul du TCF Tunisie (49 → 11 clics sur 28 j) date d'avant toute modification et se retrouve, plus faible, sur les pages TCF témoins : variation saisonnière probable.

**Hypothèses** : titres alignés sur les sous-intentions (prix, frais, contact, inscription 2027) → hausse du CTR à position égale ; contenu daté et sourcé → indexation de la lettre ; renvoi CVEC → fin de la cannibalisation sur les requêtes CVEC.

**Objectifs au 06/01/2027** (à confirmer, pas des prévisions) : lettre de motivation indexée ; CTR des 5 pages au-dessus de leur niveau du 30/11 à position comparable, après correction par l'évolution du groupe témoin ; requêtes CVEC servies par le guide CVEC plutôt que par la page frais ; Dalili toujours cité sur les Aperçus IA déjà gagnés.

**Projections** : seuls les plafonds théoriques du backlog (impressions × 8 % − clics, si top 3) existent ; ce ne sont pas des prévisions de trafic. Saisonnalité attendue : pic avant les dates limites (11-22/12), creux pendant les fêtes, puis reprise en janvier ; comparer à 28 jours (09/12/2026-05/01/2027 contre 03/11-30/11/2026) et toujours rapporter les écarts à ceux du groupe témoin.

- **Tests** : lint, typecheck, tests 21/21, build 242 pages ; build servi en local : `seo:check` 134/134 sans problème (og:image 0 erreur, aucune page faiblement liée), `contract:check` respecté (19 chiffres vérifiés, dont `tcf-tunisie` et `tcf-tunisie-expression-ecrite` ajoutés), titles rendus vérifiés ; `check-claims` : 0 affirmation non sourcée sur la lettre et le guide Maroc, 1 sur le guide Sénégal, 5 sur le TCF Tunisie (prix répétés dans le tableau, source datée juste en dessous) ; la page frais garde 28 affirmations non sourcées antérieures (tableau par université, CNT-006). Dry-run des embeddings (lecture seule) : 2 127 extraits inchangés, 78 à recalculer (33 mises à jour, 45 ajouts), 40 obsolètes à supprimer, 26 mises à jour de métadonnées seules, sur les 16 pages modifiées.

## 2026-12-02 — Sprint 7 en production, Search Console, compléments TCF et lettre (branche `seo/sprint-7-complements`)
- **Production (PR #18, `c62ba05`)** : CI de `main` au vert, déploiement Vercel Production ; titles des 5 pages, adresses corrigées du guide Maroc et chiffres `tcf-tunisie` / `tcf-tunisie-expression-ecrite` de `figures.json` vérifiés en ligne.
- **Search Console, inspection d'URL le 02/12/2026 (à la demande du fondateur), puis demande d'indexation pour chaque page** :

| Page | État au 02/12 | Dernière exploration |
|---|---|---|
| Lettre de motivation | Explorée, actuellement non indexée (exploration, récupération et indexation autorisées) | 21/08/2026 : Google n'a pas vu la réécriture |
| TCF Tunisie | Indexée | 17/11/2026 |
| Campus France Maroc | Indexée | 29/11/2026 |
| Campus France Sénégal | Indexée | 18/11/2026 |
| Frais de scolarité | Indexée | 19/11/2026 |
| Guide CVEC | **Google ne reconnaît pas cette URL** (aucun sitemap ni page d'origine détectés) | jamais : 0 impression expliqué |

  Sitemap : envoyé et lu le 30/11/2026, « Opération effectuée », 131 pages découvertes ; le guide CVEC y figure en production (132 URL). Le libellé « Erreur de traitement temporaire » de l'inspection d'URL est un état antérieur à cette lecture. Aucune modification de la propriété.
- **Compléments (relecture du fondateur : ne perdre aucune information utile)** — comparaison avec les versions d'avant le sprint :
  - TCF Tunisie : 7 questions de l'ancienne FAQ rétablies avec des réponses vérifiées (TCF pour un master, niveau requis, pièce d'identité, inscription en ligne, TCF ou DELF, épreuve la plus difficile, « même francophone ») → 16 questions contre 15 avant. Section « Quel niveau viser selon ta formation ? » : tableau des certifications par candidature, repères B1 / B2 / C1 présentés comme des repères, pas des règles (Campus France Tunisie ne publie aucun niveau minimum), formations enseignées en anglais (dispense de Campus France Maroc hors L1 ; rien de publié pour la Tunisie). Inscription : réservation en ligne, inscription et paiement sur place (pas de paiement en ligne mentionné) ; pièce d'identité : liste non publiée par l'Institut français, sa FAQ évoque la carte d'identité. Corrigé au passage : l'ancienne FAQ annonçait des résultats « en 15 jours » (5 semaines environ selon l'Institut français).
  - Lettre de motivation : section « Particularités selon ton pays » rétablie avec des faits vérifiés (sans les affirmations non vérifiables de l'ancienne version, dont la mention de l'AMCI) ; FAQ « en anglais » (Campus France ne publie pas de règle) et « faire relire » ; mention des mentors présentée comme une fonction à venir (« Mentors bientôt » sur le site).
  - Non rétabli : l'ancien exemple « master de droit » (affirmations invérifiables sur Paris 1) ; le droit apparaît dans l'exemple de réorientation.
- **Tests** : lint, tests 21/21, build 242 pages ; build servi en local : les 2 pages en 200, données structurées FAQ 16 questions (TCF) et 7 (lettre), `check-claims` 5/21 (TCF, prix du tableau sourcé juste en dessous) et 0/1 (lettre).
- **À faire après fusion** : synchroniser la base de l'assistant (fondateur) ; nouvelle demande d'indexation inutile (la file prioritaire est déjà prise, Google explorera la version à jour).

## 2026-12-02 — Sprint 8, chantier 1 : confidentialité, attribution, adresses du Maroc (branche `seo/sprint-8-donnees`)
- **Contrôle de production après la PR #19** (`d61414d`) : CI au vert, déploiement Vercel Production, sections rétablies en ligne. Assistant public de production (`/api/assistant`, 7 questions, journalisées dans `assistant_queries`, canal `site`) : réponses justes et sourcées sur le prix du TCF Tunisie et la formule de L1, le TCF pour un master, la pièce d'identité, l'inscription en ligne, la lettre en anglais, l'adresse corrigée de Casablanca, le contact du Sénégal. Nuance : « inscription en ligne » au lieu de « réservation en ligne ».
- **DATA-002 — constat** : `compiler.removeConsole: true` retirait déjà tous les `console.*` du code compilé. Les emails écrits par les routes calendrier, simulateur et comparateur n'atteignaient donc pas les journaux de production, **mais aucune erreur non plus** : un échec d'écriture en base, de PDF ou d'envoi Resend était invisible.
- **DATA-002 — correctif** :
  - nouveau `lib/log.ts` (`logError`) : nom, code, statut et message tronqué, emails masqués ; jamais l'objet d'erreur complet (un `details` Postgres peut contenir la ligne refusée) ;
  - tous les `console.error` serveur passent par `logError` (routes d'outils, `subscribe`, `partenaires`, `checklist`, `cron`, `admin/mentors`, `api/v1/*`, `lib/call.ts`, `lib/notify.ts`, `lib/assistant/answer.ts`) ;
  - logs de débogage supprimés : corps complet, email, préfixe de la clé Resend (y compris `/api/test-email`), charge utile des formulaires côté navigateur ;
  - `removeConsole: { exclude: ['error'] }` : seules les erreurs, sans donnée personnelle, apparaissent dans les journaux Vercel ;
  - les erreurs d'envoi Resend (renvoyées dans le résultat, sans exception) sont maintenant détectées.
- **DATA-003 — constats** :
  - chaque outil écrasait `source` et `simulateur_data` du précédent ;
  - les formulaires de l'accueil, de l'appel à l'action des articles et de la page À propos **n'envoyaient pas de `source`**, donc toutes ces inscriptions étaient enregistrées « web » ;
  - `source` était un texte libre non filtré.
- **DATA-003 — correctif, sans migration** :
  - nouveau `lib/waitlist.ts` (`recordWaitlistSignup`), qui remplace 4 écritures dupliquées. `source` garde la première origine ; `simulateur_data` reste cohérent avec elle, et l'admin l'affiche selon `source`. `metadata` cumule les origines, le dernier résultat de chaque outil, le nombre d'inscriptions, la page du formulaire et la page d'entrée de la visite (chemins internes uniquement, revalidés côté serveur) ;
  - `source` filtrée par liste blanche ;
  - les 3 formulaires envoient leur source.
  - Fonctions pures dans `lib/waitlist-metadata.ts`, testées. Solution durable recommandée par l'audit de l'app : table `tool_results` (migration à autoriser).
  - Les origines déjà écrasées ne sont pas récupérables.
- **GA4 (sans navigateur)** :
  - balise `G-95T08PB2MV` présente en production ;
  - événements de l'assistant reçus jusqu'au 30/11 (`assistant_open` 18, `assistant_question` 11, `assistant_fallback` 1) ;
  - colonne « Événements clés » à 0 : `waitlist_signup` n'est pas marqué comme événement clé (modification de la propriété, à valider) ;
  - ~~`cta_click` défini dans `lib/analytics.ts` mais émis nulle part~~ : **constat erroné**, corrigé le 02/12. `cta_click` est émis par `components/AnalyticsListener.tsx` (attributs `data-cta`), et GA4 en a reçu 8 sur 28 jours.
  - Vérification des événements depuis le 30/11 dans l'interface GA4 : en attente (extension Chrome déconnectée).
- **CNT-013** : pages « Contact & accès » de if-maroc.org relevées le 02/12/2026.
  - Erreurs sur les deux pages TCF Maroc : adresses de Casablanca, Fès et Tanger fausses ; les 2 téléphones donnés étaient faux (Casablanca, Rabat) ; liens vers `institutfrancais-maroc.com`, domaine qui ne répond plus ; Alliance française de Casablanca (site qui ne répond plus) retirée.
  - Remplacés par un tableau vérifié des 5 Instituts et par l'inscription « exclusivement en ligne ».
  - Pages : `tcf-maroc-2026-guide-complet`, `calendrier-tcf-maroc-2026-dates-sessions`.
  - **Groupe témoin du 06/01/2027** : `calendrier-tcf-maroc-2026-dates-sessions` en sort (corrigée le 02/12) ; restent `tcf-senegal-dakar-guide-2026`, `visa-etudiant-france-maroc-2026` et `delf-dalf-vs-tcf-etudiant-etranger-france`.
- **Non testé en local** : l'écriture réelle dans `waitlist` (la base locale est celle de production). À valider après déploiement par une inscription de test du fondateur, avec son propre email, puis lecture de la ligne.

## 2026-12-02 — Sprint 8, chantier 2 : conversions fiables, CRO-003, indexation des pages outils (branche `seo/sprint-8-chantier-2`)
- **Production du chantier 1 vérifiée** (`b09cbe2`, CI au vert) : pages TCF Maroc corrigées en ligne (`dateModified` 02/12, plus aucun lien vers l'ancien domaine), `/api/test-email` répond 401 sans jeton.
- **GA4 (Chrome, propriété 544283467)** :
  - `waitlist_signup` marqué **événement clé** le 02/12/2026, sur autorisation du fondateur ;
  - reçus sur 28 jours (4/11-1/12) : `cta_click` 8, `assistant_first_question` 3 (1,00 par utilisateur, donc aucun doublon), `checklist_download` 2, `simulator_start` 1, `simulator_complete` 1, `waitlist_signup` 1 ; `partner_form_submit` absent, car aucun lead partenaire depuis le 30/11 (base) ;
  - **écart** : 1 `waitlist_signup` dans GA4 pour 0 nouvelle ligne `waitlist` depuis le 30/11 (agrégat). L'événement partait aussi pour un inscrit déjà présent : corrigé.
- **Conversions fiables** :
  - les routes d'inscription renvoient `waitlist: 'new' | 'existing' | 'failed'` (ajout au contrat ; l'app n'appelle pas ces routes, vérifié en lecture seule dans `dalili-app`) ;
  - `waitlist_signup` n'est émis que pour un **nouvel** inscrit ;
  - `/api/subscribe` renvoie 503 si l'enregistrement échoue, au lieu d'un succès sans inscription.
- **Usage séparé des conversions** :
  - nouveaux événements `email_form_view` et `tool_pdf_sent` ;
  - `checklist_download` passe en `activation` ;
  - `simulator_complete` compté une fois par résultat distinct ;
  - `cta_click` reçoit un paramètre `cta_type` et suit automatiquement les liens d'article vers les outils.
  - Détail : `ANALYTICS-TRACKING.md`.
- **Inscriptions simultanées** : verrou optimiste sur `metadata.signups` (`applyWaitlistSignup`) ; une requête concurrente relit et refusionne, aucun historique n'est écrasé. Tests : 3 requêtes simultanées pour le même email, 2 premières inscriptions simultanées, ligne antérieure à DATA-003 (origine reprise, page d'entrée non inventée). Aucune migration.
- **Journaux** : audit des `console.*` serveur. Il n'en reste que derrière `NODE_ENV === 'development'` (JSON-LD de l'article) et un `console.warn` sans donnée, tous deux retirés à la compilation.
  - Daily : seul le code d'erreur est journalisé, plus le corps de la réponse.
  - `/api/test-email` : jeton comparé en temps constant (`lib/admin-auth.ts`, comme `/api/admin/*`), dans un en-tête, jamais dans l'URL.
  - Les routes d'outils ne renvoient plus le message d'erreur interne au navigateur.
- **CRO-003 (calendrier)** :
  - encart « Garde ce calendrier en PDF » au-dessus des étapes, et bloc complet après les étapes (état partagé) ; le calendrier reste consultable sans email ;
  - case liste d'attente **non cochée par défaut** : sans elle, l'email n'est pas enregistré et la notification au fondateur ne le contient pas ;
  - erreurs affichées dans la page (`role="alert"`) au lieu de `alert()` avec du JSON brut ;
  - libellés accessibles, champ en 16 px (pas de zoom automatique sur iOS), boutons de 46 px ou plus, mobile en colonne, animation désactivée si l'utilisateur la refuse.
  - Effet attendu : moins d'inscriptions issues du calendrier, puisqu'elles ne sont plus implicites, mais des inscriptions consenties. Pas de test A/B à ce volume.
- **GRO-009 (Search Console, rapport Pages)** : 91 pages indexées, 52 non indexées.
  - **34 explorées, non indexées** : 11 villes et le hub `/villes`, 4 universités, `/calendrier`, `/comparer`, 15 articles, `/contact`, `/?ref=producthunt`. Pour la plupart, dernière exploration entre juillet et octobre.
  - **9 erreurs 5xx**, toutes sur `/blog/*/opengraph-image`.
  - 1 doublon (`/faq/arrivee-france-etudiant`, exploré le 26/09 ; canonical présent aujourd'hui) et 1 redirection `http` vers `https` (normale).
  - Lot 1 corrigé :
    - `/calendrier` (137 mots, aucun H2) : tableau officiel des dates limites par pays (source unique `campus-france-calendar.json`), liens vers les 6 guides pays, FAQ **visible** ;
    - `/comparer` (107 mots, outil rendu seulement côté client) : liste des villes avec liens vers chaque guide ville, FAQ visible. La réponse « ville la moins chère » est générée depuis `lib/cities.ts` : l'ancienne (« Clermont-Ferrand 500-800 € ») contredisait les données de l'outil ;
    - le JSON-LD FAQPage de ces deux pages provient de la même source que le texte affiché (`faqPageJsonLd`, `components/ToolFaq.tsx`).
  - **Images de partage** : toutes les images d'article étaient identiques (image générique), car `content/blog` est illisible dans la fonction serverless, et générées à la demande (2 à 3,5 s, 5xx intermittents). Elles sont désormais prégénérées au build (`generateStaticParams`), avec le vrai titre.
- **Maillage vers les outils** : il y avait 4 liens d'article vers `/calendrier`, 4 vers `/simulateur` et 0 vers `/comparer` sur 78 articles. Nouvel encart serveur `ToolCTA` en fin d'article, choisi selon le cluster :
  - calendrier pour Campus France, les pays, le visa et la médecine ;
  - comparateur, puis simulateur, pour le logement et la vie étudiante ;
  - simulateur pour la banque, les aides et l'emploi.
  - Il n'apparaît pas si l'article lie déjà l'outil, ni sur les **20 pages en mesure jusqu'au 06/01/2027** (sprint 7 et groupe témoin).
- **Assistant, TCF Tunisie** (« inscription en ligne » au lieu de « réservation en ligne ») :
  - le contenu était juste ;
  - la récupération aussi : 6 extraits, similarité maximale 0,709, dont « Réservation en ligne, inscription finalisée sur place » ;
  - **erreur de génération** : le modèle a simplifié à partir de l'extrait de FAQ arrivé en tête, qui disait seulement « à l'inscription ».
  - Correctif : cet extrait est rendu autonome (« finalises l'inscription et le paiement sur place : seule la réservation du créneau se fait en ligne »). Modèle et seuil inchangés.
- **`tool_results`** : proposition d'architecture dans `TOOL-RESULTS-PROPOSAL.md`, alignée sur le jalon M5 de l'app (`claim_site_history()`). Aucune migration.
- **CLAUDE.md** : règle permanente « aucune connaissance utile perdue lors des réécritures SEO ».
- **GA4 en local** : la balise se chargeait aussi en `next dev` et `next start`. Les vérifications locales du 02/12 (calendrier Maroc → septembre 2027) ont envoyé quelques événements de test (`page_view`, `simulator_start`, `simulator_complete`, nom d'hôte `localhost` ; `email_form_view` n'apparaît finalement pas dans la liste GA4 au 03/12) à la propriété de production ; on peut les exclure en filtrant sur le nom d'hôte. GA4 n'est désormais chargé que dans les builds Vercel (`process.env.VERCEL`), aperçus compris.
- **Contrôle visuel (Chrome, build local)** : encart au-dessus des étapes (bureau et 390 px) ; erreur affichée sous le seul formulaire envoyé. Une erreur d'hydratation venait des guillemets dans le CSS injecté (`[aria-invalid="true"]`, échappés par React) : corrigée. Encart outil vérifié dans un article (`data-cta` présents). Aucun formulaire envoyé.
- **Image de partage** : « ≈ » (absent de la police intégrée, téléchargement d'une police en échec au build) est remplacé par « ~ » dans les extraits.
- **Non testé** : l'écriture réelle en base (procédure d'inscription de test dans `ANALYTICS-TRACKING.md`) et l'indexation effective. Demandes d'indexation de `/calendrier` et `/comparer` à faire après le déploiement.


## 2026-12-03 — Sprint 8, chantier 3 : production du chantier 2, CRO-004, santé (GRO-006/007), GEO, GRO-009 (branche `seo/sprint-8-chantier-3`)

### Production du chantier 2 (vérifié le 03/12)
- `2ec745d` en ligne, CI verte. `/calendrier` (798 mots, 3 H2, 3 FAQ visibles) et `/comparer` (522 mots) en `index, follow`.
- Images de partage : 1200 × 630, titre propre à chaque article (contrôle visuel), servies depuis le cache Vercel (`HIT`) en 0,6 à 1,8 s (mesure depuis le poste, téléchargement de 175 Ko compris).
- Encart outil en fin d'article présent en production (`data-cta-location="article_tool"`).
- Assistant, « Quelle pièce d'identité apporter le jour du TCF en Tunisie ? » : la réponse dit désormais « finaliser ton inscription et ton paiement sur place », source `tcf-tunisie-centres-dates-2026` (1 question, journalisée dans `assistant_queries`).
- Search Console : indexation demandée pour `/calendrier`, `/comparer`, Sorbonne Université, Université de Lille et Université Grenoble Alpes ; quota quotidien atteint à la 6e demande.

### GA4 et données
- `partner_form_submit` (événement clé validé par le fondateur) n'est émis que si `/api/partenaires` répond `saved: true` : plus d'événement pour le piège à robots, dont la réponse reste `{ ok: true }` (sans `saved`, rien ne trahit la détection). Le marquage dans GA4 se fera à la première réception (l'interface ne permet de cocher qu'un événement déjà reçu ; aucun en 28 jours).
- GA4 chargé seulement si `VERCEL_ENV === 'production'` (les aperçus de PR n'envoient plus rien).
- **Consentement (CONS-001, ajouté avant la fusion à la demande du fondateur)** : GA4 déposait ses cookies dès la première page, sans choix préalable. Désormais :
  - bandeau « Mesure d'audience » avec Refuser et Accepter identiques ; rien n'est chargé avant le choix ni après un refus ;
  - GA4 après « Accepter » seulement, signaux publicitaires refusés, Google Signals désactivé, cookies de 13 mois au plus ;
  - choix gardé 6 mois ; « Gérer les cookies » dans le pied de page et sur `/confidentialite`, dont la section Cookies est réécrite (la mention « refusez-les dans votre navigateur » n'était plus exacte) ;
  - la même page précise qu'un PDF demandé sans liste d'attente n'est pas enregistré en base.
  - Contrôlé dans Chrome sur un build local en mode production, avec l'envoi GA4 bloqué par `ga-disable` dans l'onglet. Avant le choix et après un refus : ni script Google ni `dataLayer`. Après « Accepter » : gtag.js chargé, file dans l'ordre consentement, réglages, config. Retrait : page rechargée et cookies `_ga*` de test supprimés. « Gérer les cookies » rouvre le bandeau avec le choix actuel et y place le focus. Mobile : le bandeau se place au-dessus de la bulle de l'assistant.
  - **Effet sur la mesure** : GA4 ne compte plus que les visiteurs qui acceptent. Les volumes GA4 avant et après le déploiement ne sont pas comparables ; les bilans du 06/01/2027 s'appuient sur la Search Console et Supabase.
- Doublons : le ratio d'un événement par utilisateur ne suffit pas. Garde-fous en place dans le code : `waitlist_signup` seulement pour `waitlist: 'new'` (test de concurrence), `simulator_complete` dédupliqué par paramètres, `email_form_view` une fois par outil et par page. La preuve en production viendra de DATA-005 (procédure réécrite : PDF sans inscription, première et seconde inscription).
- Inscriptions de test : une adresse `+…test…` est marquée `metadata.test = true` (test unitaire), pour l'exclure des KPI commerciaux.

### CRO-004 (simulateur et comparateur, principes du calendrier)
- Le simulateur **exigeait un email pour afficher le budget** : le résultat s'affiche désormais directement ; le PDF devient facultatif, sous le résultat.
- Simulateur et comparateur : liste d'attente seulement si la case est cochée (non cochée par défaut) ; sans elle, l'adresse n'est pas enregistrée et la notification interne indique « PDF seul ».
- Erreurs affichées dans la page (plus d'`alert()` ni de JSON brut) ; `email_form_view`, `tool_pdf_sent` (avec `waitlist_opt_in`), `waitlist_signup` si nouvel inscrit.
- Un seul composant et une seule logique d'envoi pour les trois outils (`components/ToolPdfForm.tsx`, `useToolPdfForm`) ; `CalendrierPdfForm.tsx` supprimé.
- Correctif mobile : les styles mobiles des étapes du simulateur n'étaient injectés qu'à l'étape email.
- `/comparer` annonçait 15 villes dans la liste et 14 dans l'en-tête : Caen a un guide mais pas de scores ; la liste ne montre plus que les 14 villes comparables.
- Contrôlé dans Chrome (local, bureau et 390 px) : résultat sans email, case non cochée, erreur sous le formulaire. Aucun formulaire envoyé.

### Découverte des outils
- Pages pays (6) : un encart outils (calendrier, simulateur) après les dates limites Campus France, suivi `pays_tool`. Avant : outils liés seulement depuis le pied de page.

### GRO-006 / GRO-007 (santé)
- **Intentions** (mapping et Semrush) : « ameli étudiant étranger » 5 400/mois, pos. 12 ; « carte vitale étudiant étranger » pos. 18 ; « css étudiant » pos. 9 ; « sécurité sociale étudiant étranger » pos. 17. Trois pages se partageaient ces requêtes.
- **Fusion** `securite-sociale-etudiante-france-inscription` (632 mots, jamais indexée) → `carte-vitale-etudiant-etranger-guide` : redirection 301 côté site (`next.config.mjs`), champ `mergedInto` ; la page sort du blog, du sitemap et de la base de l'assistant (ses extraits seront supprimés à la prochaine synchronisation), mais **l'API de contenu sert toujours le slug** (contrat de l'app et étape « assurance » de `journey.ts`, inchangés ; `url` pointe vers le guide conservé). liens internes mis à jour dans 12 contenus (10 articles, 2 guides villes) et dans la fiche Université de Montpellier ; le lien de `visa-etudiant-france-senegal-2026` (gel de mesure) passe par la 301 jusqu'au 06/01. Liens externes : les 20 liens GSC du 30/11 viennent d'euromedpath (pilier médecine), LinkedIn, GitHub et Reddit ; leurs pages cibles n'ont pas été vérifiées une à une, la 301 les transmet de toute façon.
- **Connaissances comparées** :
  - reprises dans le guide carte Vitale : la réforme de 2019 (fin des mutuelles étudiantes obligatoires, LMDE et SMERRA), le rattachement au régime général, la mutuelle complémentaire facultative, et les deux questions de FAQ (mêmes droits que les étudiants français ; affiliation gratuite) ;
  - plafond CSS : déjà dans le guide CSS, désormais vérifié ;
  - **non reprise** : « justificatif de domicile » parmi les pièces, absent de la liste officielle consultée le 03/12.
- **Guide ameli / carte Vitale**, titre « Ameli étudiant étranger : inscription et carte Vitale 2026 » :
  - réponse autonome sous l'étape 1 ;
  - liste officielle des pièces (etudiant-etranger.ameli.fr, page Assistance, 03/12) : **ajout** de l'acte de naissance (apostille ou légalisation selon le pays) et du visa, et d'un blocage « acte non apostillé » ;
  - portail en 5 langues, fermeture de l'espace après inscription, numéro 3646 ;
  - **retiré** : l'autorisation parentale des moins de 16 ans, absente de la liste officielle.
- **Guide CSS**, titre « Sécurité sociale et CSS (ex-CMU) étudiant étranger 2026 » :
  - plafonds vérifiés (ameli 31/03/2026, service-public 01/07/2026) : 10 421 €/an pour la version gratuite, 14 069 €/an avec participation, à 8, 14 ou 21 €/mois selon l'âge ;
  - **corrigé** : « du 1er avril 2026 au 31 mars 2027 » (aucune date de fin publiée) et « quelques euros par jour » ;
  - **ajouté** : l'exception aux 3 mois de résidence pour les étudiants, et la règle du foyer parental avant 25 ans ;
  - consultation chez un généraliste à 30 € : 19 € remboursés avec médecin traitant, 8,40 € sans (ameli, 03/12), **au lieu de** 25 € et « 30-40 % » ;
  - **retirés** : les montants du spécialiste (30 €, environ 21 € et 9 €), non vérifiables.
- **Médecin traitant** (non indexée) :
  - mêmes corrections ; l'exemple du dermatologue (50 €, 40 €, 28 €, 16 €, non vérifiable) est **remplacé** par l'exemple chiffré d'ameli ;
  - plafond CSS 9 720 € → 10 421 € ;
  - **retiré** : le tarif de 25 € de la téléconsultation.

### GEO (GRO-011) : réponses autonomes, chiffrées, sourcées et datées
- Pages traitées :
  - carte Vitale (étape 1) ;
  - CSS ;
  - budget : réponse et question « Combien d'argent faut-il pour étudier en France en 2026 ? », 891,80 €/mois soit 10 701,60 € ;
  - Cameroun : dates 2027 ;
  - alternance : grille des salaires d'apprenti 2026 (service-public F2918, 01/12/2026) ;
  - logement CROUS : campagne DSE 2026-2027 du 1er mars au 31 mai 2026, dates 2027-2028 « non publiées au 03/12/2026 ».
- **Frais de scolarité non modifiée** (gel de mesure jusqu'au 06/01).
- CROUS, **retirés ou corrigés** :
  - la statistique « 80 % des étudiants étrangers », sans source ;
  - « date limite début mai » ;
  - « bourses réservées aux Français et Européens », remplacé par les conditions officielles (titre de séjour, 2 ans de domicile et de foyer fiscal en France).
- Mesure : protocole et référence dans `GEO-STRATEGY.md` ; aucun résultat garanti.

### GRO-009 : quelles URL doivent être indexées
Sur les 34 « explorées, non indexées » :
- **À indexer (30)** : `/villes` et 11 villes, 4 universités, 14 articles.
- **Fusionnée (1)** : `securite-sociale-etudiante-france-inscription`, redirigée.
- **Redirection (1)** : `visa-etudiant-france-senegal-procedure`, déjà en 301.
- **Hors objectif (2)** : `/?ref=producthunt`, doublon paramétré de l'accueil (canonical vers `/`), et `/contact`, page utilitaire.

Le contenu n'est pas trop maigre : 1 500 à 3 250 mots par ville, avec un indice de Jaccard de 0,27 à 0,43 entre villes (faible recouvrement), et 3 100 à 4 200 mots par université. La plupart ont été explorées avant leur enrichissement du 01/11. Leviers : demandes d'indexation étalées (quota), liens depuis les pages pays et les outils, liens externes (liste privée de 20 partenaires dans `.seo-private/`).

### Non testé
- Écritures réelles en base et emails (DATA-005, à faire par le fondateur).
- Effet sur l'indexation et les citations IA.

## 2026-12-03 — Clôture du Sprint 8 (branche `seo/sprint-8-cloture`)

- **Synchronisation de l'assistant** (fondateur, 03/12) : 2 210 extraits ; la page fusionnée n'a plus d'extraits. Vérifié avant : ses 6 extraits sont couverts par le guide Ameli, sauf le « justificatif de domicile » (absent de la liste officielle) et la fin de validité « 31 mars 2027 » (non publiée) ; le plafond de la CSS reste dans le guide CSS, lié depuis le guide Ameli.
- **Réponses réelles de l'assistant** (production, 4 questions, journalisées) :
  - inscription à ameli et pièces à fournir : liste officielle, sans justificatif de domicile ; source guide Ameli ;
  - délais de la carte Vitale : soins avec l'attestation provisoire ; source guide Ameli ;
  - plafond de la CSS : 10 421 €/an, environ 868 €/mois, 14 069 € avec participation ; source guide CSS ;
  - généraliste avec ou sans médecin traitant : 19 € contre 8,40 € ; sources guides CSS et médecin traitant.
- **Correction** : la réponse sur le médecin traitant affirmait qu'avec la CSS, « ne pas avoir de médecin traitant ne te coûte pas d'argent ». Elle reprenait le guide médecin traitant, qui contredisait le guide CSS. Selon la fiche F10027 de service-public.gouv.fr (vérifiée le 01/07/2026), le tiers payant de la CSS suppose de respecter le parcours de soins. Phrase **corrigée** : la CSS couvre la part non remboursée, sans franchise ni participation de 2 €, mais déclarer un médecin traitant reste utile. Une section à resynchroniser.
- **Ancien guide sécurité sociale, servi à l'app** (étape « assurance » du parcours) :
  - « justificatif de domicile » et « RIB français » **remplacés** par la liste officielle (pièce d'identité, acte de naissance apostillé ou légalisé selon le pays, visa, titre de séjour, attestation d'inscription, IBAN) ;
  - « plafond valable du 1er avril 2026 au 31 mars 2027 » **remplacé** par « 10 421 €/an, environ 868 €/mois, en vigueur depuis le 1er avril 2026, revalorisé chaque 1er avril » ;
  - « couvre les 30 % non remboursés » **remplacé** par « prend en charge ce que l'Assurance Maladie ne rembourse pas ».
  Sur le site, la page reste redirigée et sans extraits dans l'assistant.
- **Consentement en production** (Chrome, envoi GA4 bloqué dans l'onglet de test) :
  - avant le choix et après un refus, aucune requête vers Google ;
  - après « Accepter », seul gtag.js est chargé, avec la publicité refusée ;
  - le retrait recharge la page et supprime les cookies `_ga*`.
- **Search Console** : nouvelle demande pour Aix-Marseille refusée (quota quotidien atteint). Le sitemap est lu le 30/11, 131 URL, sans erreur.
- **Partenaires** : 5 messages personnalisés dans `.seo-private/out/partenaires-backlinks-2026-12.md`, à envoyer à la main.
- Bilan : `docs/seo/SPRINT-8-BILAN.md`. Sprint 9 : `docs/SPRINT-9-LANCEMENT-APP.md`.

## 2026-12-06 — Assistant : salutations et remerciements sans IA (branche `fix/assistant-salutations`)

- **Problème** : « Saluut », « bonjour » ou « merci » partaient dans la recherche, restaient sous le seuil, et l'étudiant lisait « Je n'ai pas cette information dans nos guides » suivi de 3 guides sans rapport, souvent dès son premier message dans l'app. Mesure (agrégat, motif approximatif) : 3 des 77 refus enregistrés étaient une salutation seule (2 site, 1 app).
- **Correctif** (`lib/assistant/small-talk.ts`, appelé en tête de `answerQuestion`, donc site et app) : réponse fixe en français, anglais, arabe ou darija (`docs/GUIDES-A-ECRIRE.md` §4), sans recherche, traduction ni appel à Claude. Le message ne doit contenir que des mots d'accueil, de remerciement ou de liaison, au plus 10. Un seul autre mot ou un chiffre et la question suit le circuit normal.
- **Contrat de l'app inchangé** : `meta` + un `text`, sans sources (types existants, aucune clé ajoutée ni retirée). Rendu vérifié dans le code de l'app (`useAssistant.ts`, lecture seule) et du site (`AssistantPanel.tsx`).
- **Journal** : `assistant_queries` avec `model = 'small-talk'`, `fallback_triggered = false`, 0 jeton, 0 $. Aucune migration (colonne `model` existante, sans contrainte).
- **Quota de l'app** : une salutation ou un merci ne consomme pas l'une des 30 questions du jour (`app/api/v1/assistant/route.ts`).
- **Admin** : ces échanges sont exclus du nombre de questions, donc du taux de refus (`app/api/admin/overview/route.ts`). La requête de suivi hebdomadaire de `GUIDES-A-ECRIRE.md` les compte à part (colonne `accueil`), testée en lecture seule.
- **Benchmark** : O02 (« Salut ») est « non mesurée », comme en production (`scripts/assistant-benchmark.mjs`).
- **Tests** :
  - `scripts/check-assistant.ts` : salutations, mercis et vraies questions qui ne doivent pas être prises pour un salut ; les 64 autres questions du benchmark ne sont pas détournées ;
  - `answerQuestion` de bout en bout, réseau simulé : un seul appel (l'écriture du journal), ni Voyage ni Claude ;
  - `npm run typecheck`, `npm run lint`, `npm test` : OK.
- **Non testé** : la réponse en production sur le site et dans l'app (après déploiement), et le filtre admin sur la vraie base.
- **Reste du §4** : « D'où viennent tes infos ? » et « frustration », non faits.

## 2026-12-06 — Titre de séjour étudiant : code e-photo et audit administratif (branche `fix/titre-sejour-ephoto`)

Signalé par le fondateur : le guide `titre-sejour-etudiant-france-renouvellement` ne parlait pas du code e-photo. Toute la page a été revérifiée le 06/12/2026 auprès des sources officielles :
- [F2231](https://www.service-public.gouv.fr/particuliers/vosdroits/F2231) (vérifiée par Service Public le 01/12/2026) ;
- la liste des justificatifs « étudiant » et l'aide en ligne de l'ANEF (textes de l'interface) ;
- la page du ministère de l'Intérieur sur les documents provisoires de l'ANEF ;
- les fiches F38329, F39530, F17048, F17319 et F2215.

**Ajouté**
- Section « Le code e-photo » : code de 22 caractères, saisi sans espace et en majuscules ; une seule démarche ; validité 6 mois ; activation jusqu'à 48 h. Cabines et photographes agréés, carte de France Titres (ANTS). Erreur n° 2 et FAQ dédiées.
- Contrat d'engagement à respecter les principes de la République : à signer en version française. Les Marocains et les Tunisiens étudiants le signent ; les Algériens en sont dispensés.
- Carte pluriannuelle étudiant : durée égale aux années restantes du cycle ; critères du caractère réel et sérieux des études ; un redoublement par cycle ne suffit pas à le remettre en cause.
- Examen civique : il ne concerne pas la carte étudiant, qui n'est pas soumise au CIR. Ajouté en texte et en FAQ.
- ANEF :
  - l'attestation de dépôt n'est pas un document de séjour ;
  - une prise d'empreintes peut être demandée ;
  - convocation en préfecture pour la remise de la carte ;
  - formats acceptés (.jpg, .pdf, .png, .bmp, .tiff), 10 Mo par fichier, traduction des pièces.
- Refus implicite au bout de 90 jours sans réponse.
- Encadré FAQ pour les Algériens (F2215). Révisé le 07/12/2026, voir plus bas.

**Corrigé**
- Justificatif de domicile : moins de **6** mois, et non 3. Liste des pièces acceptées, hébergement chez un particulier, hôtel.
- Timbres fiscaux : ~~100 € seulement~~. **Erreur de la version du 06/12, corrigée le 07/12** : F2231 indique bien 100 € pour la carte d'un an et 150 € pour la carte pluriannuelle (voir plus bas).
- Récépissé → **attestation de prolongation d'instruction**. Avec le précédent titre, elle autorise le franchissement des frontières Schengen. Le guide disait l'inverse. La durée de « 3 mois renouvelable » est retirée, car la source ne la publie pas.
- Recours : ~~48 h, 15 jours ou 30 jours~~. **Erreur de la version du 06/12, reprise de F2231 et corrigée le 07/12** : ces délais sont antérieurs à la réforme du 15/07/2024 (voir plus bas).
- « APS recherche d'emploi » → carte (ou VLS-TS) « recherche d'emploi / création d'entreprise » : 1 an, non renouvelable (F17319). Corrigé aussi dans `informatique-france-etudiant-etranger`. **Nuancé le 07/12** : l'APS existe encore pour certaines nationalités (voir plus bas).
- « Ce que fait Dalili » :
  - les rappels décrits correspondent maintenant à l'étape `renouvellement` réelle de l'app ;
  - la mise en relation « avec des étudiants de ta préfecture » est retirée, la fonction n'existant pas.
- Liste des ressources alignée sur l'officiel : attestation de solde créditeur, virements d'un tiers, fiches de paie, bourses.

**Retiré** (invérifiable ou absent des listes officielles)
- Tableau des délais par ville (2 à 6 mois, etc.) : aucun délai n'est publié officiellement. Il est remplacé par le repère officiel des 90 jours.
- Pièces absentes des listes officielles : attestation de validation OFII, avis d'imposition, « passeport entier, toutes les pages ». La page indique désormais que la préfecture peut demander des compléments.
- Phrases non vérifiables sur l'interface de l'ANEF (« crée un compte avec ton numéro de titre », « impossible de sauvegarder en cours de route »).

**Après fusion** : resynchroniser l'assistant. Deux guides ont changé ; le guide de renouvellement est lu par l'étape `renouvellement` de l'app. Vérifier `/api/content/v1` pour ce slug et le rendu dans l'app.

**Signalé, non modifié** : le guide `ofii-validation-visa-etudiant-france-guide` décrit une « photo d'identité numérique, JPG, max 500 Ko » pour la validation du visa. À revérifier dans un audit séparé.

### Révision du 07/12/2026, avant fusion (demandée par le fondateur)

Le fondateur a relevé une incohérence sur les délais de recours contre une OQTF. Toutes les affirmations juridiques de la page ont été revérifiées le 07/12/2026, sur les articles du CESEDA en vigueur (Légifrance) et sur les fiches service-public.gouv.fr F2231, F2215, F18362, F17319, F2713, F12189 et F15763. La page du ministère de l'Intérieur sur les accords bilatéraux de mobilité professionnelle a aussi été consultée.

**Corrigé dans `titre-sejour-etudiant-france-renouvellement`**
- **Recours contre une OQTF** :
  - délais : **1 mois** en cas général (R. 911-1, en vigueur depuis le 08/06/2026), **7 jours** en cas d'assignation à résidence ou de détention (L. 614-2, L. 614-3, L. 921-1), **48 heures** en rétention (R. 921-2-1) ;
  - délais de jugement : 6 mois, 15 jours et 96 heures ;
  - un recours gracieux ne prolonge pas le délai d'1 mois ;
  - le délai d'1 mois est interrompu en cas d'assignation ou de rétention (R. 921-1) ;
  - le recours est suspensif ; aide juridictionnelle possible (L. 911-1).
- **Désaccord entre fiches** : F2231 (vérifiée par Service Public le 01/12/2026) affiche encore « 48 heures, 15 jours ou 30 jours ». Ce sont les délais d'avant la loi n° 2024-42 (réforme en vigueur le 15/07/2024). Un encadré de la page explique cet écart.
- **Refus écrit sans OQTF** : renvoi aux voies et délais indiqués sur la décision, sans chiffre non vérifié.
- **Frais**, depuis le 01/05/2026 (loi n° 2026-103, art. 128 ; L. 436-1, L. 436-5, L. 436-7). Présentés en tableau :
  - carte d'un an : 100 € (50 € de taxe + 50 € de timbre) ;
  - carte pluriannuelle : **150 €** (100 € + 50 €) ;
  - certificat de résidence étudiant algérien : 100 € (F2215) ;
  - dépôt hors délai : + 180 € (L. 436-5).
- **APS** : F17319 rappelle que les ressortissants d'un pays lié à la France par un accord sur les flux migratoires peuvent obtenir une APS pour une 1re expérience professionnelle. Ajout d'un tableau par pays, d'après la page du ministère :
  - APS « Master » : Bénin, Burkina Faso, Maurice, Tunisie, Cap-Vert, Congo (Brazzaville), Gabon, Inde ;
  - carte RECE de 12 mois : Monténégro, Serbie, Géorgie, Bosnie-Herzégovine.
  - Les étudiants algériens ne peuvent pas demander la carte RECE (F17319).
- **Étudiants algériens** (F2215, F2713) :
  - domicile : justificatif de moins de **3 mois** ;
  - acte de naissance avec filiation, traduit ;
  - contrat d'engagement républicain facultatif ;
  - récépissé pendant l'instruction ;
  - travail : **autorisation de travail obligatoire**, puis 50 % de la durée annuelle de la branche. Le « 803 h » présenté comme une limite fixe est retiré.
- **Voyages** (F12189) : tableau des documents qui permettent de revenir en France.
  - attestation de prolongation d'un renouvellement, avec le titre périmé et le passeport ;
  - attestation de décision favorable, avec le passeport ;
  - attestation de dépôt seule : visa de retour ;
  - attestation de prolongation d'une 1re demande : retour impossible.
- **Ajouté** : deux questions de FAQ (coût, délai de recours contre une OQTF) ; nuance algérienne dans l'erreur n° 6 ; montant pluriannuel dans l'erreur n° 7.

**Anciennes informations incorrectes corrigées ailleurs sur le site**
- `litige-universite-etudiant-etranger`, cas 5 :
  - « recours gracieux 2 mois puis tribunal 2 mois » remplacé par le délai d'1 mois avec OQTF. Le recours gracieux ne le prolonge pas, et le conseil d'origine pouvait faire perdre le droit au recours ;
  - « récépissé de droit dès le dépôt d'un recours » retiré : aucun texte ne le prévoit ;
  - « critère généralement 60 crédits ECTS », « changement de formation sans informer la préfecture » et « durée maximale d'études » retirés, faute de source. Remplacés par les critères de F2231 ;
  - ligne du tableau récapitulatif corrigée.
- `travailler-en-france-etudiant-etranger` :
  - Algériens : autorisation de travail obligatoire, 50 % de la durée de la branche. La phrase « le principe reste le même » était fausse ;
  - « le récépissé y autorise explicitement » remplacé par l'attestation de prolongation ANEF ;
  - la mention « à faire relire » est retirée.
- `visa-etudiant-france-algerie-2026` (encadré, section travail, erreur n° 5, FAQ) : autorisation de travail ajoutée ; 803 h présentées comme une approximation. Taxe de validation du visa : **50 € → 100 €**, montant en vigueur depuis le 01/05/2026.
- `informatique-france-etudiant-etranger` et `ecole-privee-vs-universite-publique-etudiant-etranger` :
  - « l'ancienne APS » nuancé : la carte RECE n'est pas ouverte aux Algériens, et l'APS existe encore par accord bilatéral ;
  - « Passeport Talent » remplacé par la carte « Talent », créée par la loi du 26/01/2024.
- `app/checklist` : la validation du VLS-TS coûtait « environ 50 € », remplacé par 100 € depuis le 01/05/2026 (deux occurrences).
- `app/faq/visa-etudiant-france` : 803 h nuancées (autorisation de travail, F2713).
- `app/faq/arrivee-france-etudiant` : « le récépissé délivré par ANEF » remplacé par l'attestation de dépôt et l'attestation de prolongation ; « photos » remplacé par le code e-photo.
- `app/stats` : « 803 h/an, Accord 1968 » remplacé par « ≈ 803 h/an, après autorisation de travail, F2713 ».

**Signalé, non modifié** :
- `contester-refus-visa-campus-france` : à revérifier dans un audit séparé. Il s'agit d'un autre contentieux, les refus de visa :
  - chances « 15-25 % » sans source ;
  - procédure CRRV et délais.
- `app/faq/visa-etudiant-france`, réponse « avis Campus France contestable » : traitée par GRO-020.
- `ofii-validation-visa-etudiant-france-guide` : « récépissé de validation », visite médicale OFII pour les étudiants.

## 2026-12-22 — Fusion de `main` dans `fix/titre-sejour-ephoto` (PR #28, après la PR #32)
- Seul conflit, `litige-universite-etudiant-etranger.mdx`, résolu sans perte : date de mise à jour du 21/12/2026 ; ligne « Diplôme non reconnu » de la PR #32 (attestation ENIC-NARIC en appui, sans obligation pour l'université, 4 à 6 mois) ; ligne « Titre de séjour non renouvelé » de la PR #28 (tribunal administratif, 1 mois avec OQTF, 7 jours ou 48 h selon les cas).
- Fichiers fusionnés automatiquement et modifiés par les deux PR (checklist, FAQ arrivée et visa, stats, guides école privée, informatique, visa Algérie) relus : aucune contradiction.
- Taxe de validation du VLS-TS, occurrences oubliées : note de l'étape « Validation VLS-TS » de `/checklist` (« environ 50 € ») et tableau récapitulatif de `visa-etudiant-france-senegal-2026` (« 50€ », alors que le même article indique 100 € plus haut) → 100 € depuis le 01/05/2026, d'après `taxeValidationVlsTs` (`lib/data/regulatory-figures.ts`, F2231).
- Point « signalé, non modifié » de l'entrée précédente sur `contester-refus-visa-campus-france` (« 15-25 % », procédure CRRV et délais) : traité par la PR #32 le 21/12/2026.

## 2026-12-27 — Calendrier : frais et paiement par pays (branche `seo/calendrier-frais-paiement`)
- **Pourquoi** : GSC, 28 jours au 25/12 : requêtes « paiement / frais campus france » 2 326 impressions, 2 clics ; « paiement campus france » 642 impressions, position 9,2, 0 clic. L'article ne donnait que les montants de la Tunisie et du Liban.
- **Ajouté** (`/blog/campus-france-calendrier-2026-2027`) : section « Paiement Campus France : combien, où et quand payer ? », tableau de 7 pays (`components/blog/CampusFranceFees.tsx`), 2 questions de FAQ (moyens de paiement, remboursement). Données : `payment` et `paymentsVerifiedAt` dans `lib/data/campus-france-calendar.json` (ajout seulement), reprises en texte pour l'assistant.
- **Titre avant** : « Campus France 2026-2027 : dates limites par pays (rentrée 2027) ». **Après** : « Calendrier Campus France 2027 : dates limites et frais par pays ». Description réécrite. URL inchangée.
- **Remplacé** : la réponse FAQ sur les frais, qui renvoyait au site officiel pour 5 pays, donne maintenant les 7 montants. Aucune autre information retirée.
- **Côte d'Ivoire** (guide et page pays) : `cotedivoire.campusfrance.org`, qui ne répond plus, remplacé par `ivoire.campusfrance.org` ; « à payer en ligne ou sur place » remplacé par le moyen publié (agence Société Générale) ; `sn.campusfrance.org`, qui ne répond plus, remplacé par le montant du Sénégal.
- **Réserves** : campagne non précisée sur les pages officielles d'Algérie, du Sénégal et de Côte d'Ivoire ; moyen de paiement non publié au Liban.
- **À revoir le 06/01/2027** : le guide Maroc cite aussi le paiement en agence Crédit du Maroc, que la page officielle des frais ne mentionne pas au 27/12/2026.
- **Relecture** : 24/01/2027.

## 2026-12-27 — Guide Maroc : paiement et fiabilité (branche `seo/guide-maroc-fiabilite`)
- **Référence avant** (GSC, 28/11 au 25/12, `/blog/campusfrance-maroc-guide-complet`) : 36 clics, 17 800 impressions, CTR 0,2 %, position 7,8. « paiement campus france » 639 impressions, 0 clic, position 9,2 ; « paiement campus france maroc » 248, 0 clic, 9,2 ; « campus france maroc inscription » 174, 2 clics, 9 ; « campus france maroc » 5 084, 9 clics, 6,7. Les impressions baissent depuis le pic d'avant le 15/12, position stable. Modifié avant le bilan du 06/01 (accord du fondateur) : comparer surtout les positions et le CTR par requête.
- **Titre avant** : « Campus France Maroc 2027 : inscription, frais et entretien ». **Après** : « Campus France Maroc 2027 : inscription, paiement, entretien ».
- **Sources lues le 27/12/2026** : pages frais, soumission et paiement, panier de formations, informations personnelles, entretien, réponses, dispenses de maroc.campusfrance.org ; guide de candidature et dépliant PDF de décembre 2026.
- **Ajouté** : section paiement en 4 étapes, dispenses de paiement, tableau des vœux par formation, prise de rendez-vous, lien vers les frais des autres pays, 2 questions de FAQ.
- **Corrigé car faux** : « 12 établissements » devient 7 vœux au maximum, dont 3 en Licence 1 (6 pages : guide Maroc, FAQ Campus France, FAQ visa, page pays Maroc, guide Côte d'Ivoire, Lille) ; convocation reçue par email (l'étudiant réserve lui-même, sous 15 jours) ; TCF obligatoire pour soumettre (convocation ou reçu acceptés) ; relevés « des 3 dernières années » (chaque année depuis le bac) ; traduction non certifiée acceptée (traducteur assermenté exigé) ; « EduFrance » remplacé par « Études en France ».
- **Retiré car introuvable à la source** : paiement en agence Crédit du Maroc, entretien de 20 à 30 minutes, convocation en 2 à 6 semaines, avis défavorable motivé envoyé à l'étudiant, CV obligatoire, « une quarantaine de pays », délais d'avis de la FAQ, « ~85 % d'avis favorables » (`/stats`, estimation sans source).
- **Relecture** : 06/01 puis 24/01/2027.

## 2026-12-27 — Accueil : faux témoignages remplacés par des preuves (branche `feat/accueil-preuves-sources`)
- **Retiré** : les trois avis de la page d'accueil (prénoms, universités, citations) et la mention « Témoignages représentatifs de nos utilisateurs ». Ils n'étaient pas réels (confirmé par le fondateur).
- **Ajouté** : bloc « On te montre la source » (`components/TrustSection.tsx`) : ressources du visa, heures de travail et pays suivis dans le calendrier, chacun avec sa source officielle et sa date de relecture. Les valeurs viennent de `regulatory-figures.ts` et de `campus-france-calendar.json` ; les dates de relecture de Service Public sont à mettre à jour dans le composant après chaque vérification.
- **Conservé** : gratuité et mention des liens affiliés.
- **Règle** : aucun avis, prénom ou nombre d'utilisateurs sans preuve.

## 2026-12-27 — Tunisie : trois guides et la page pays vérifiés à la source (branche `seo/guide-tunisie-fiabilite`)
- **Référence avant** (GSC, 28/11 au 25/12) : guide Campus France Tunisie 14 clics, 4 570 impressions, CTR 0,3 %, position 8,1 (« campus france tunisie » 2 206 impressions, 3 clics, 8,2) ; guide visa Tunisie 13 clics, 898 impressions, CTR 1,4 %, position 6,2. Titres et descriptions inchangés.
- **Sources lues le 27/12/2026** sur tunisie.campusfrance.org : calendrier, Licence 1, Masters, paiement, conditions générales de vente, entretien, certifications, après l'admission, adresses des trois Espaces, fermetures de fin d'année.
- **Corrigé car faux** : frais « environ 70 TND » dans les données structurées de la page pays (400 TND) ; paiement « en ligne uniquement » (aussi par carte sur place) ; test de français facultatif en master (obligatoire sauf dispense) ; rendez-vous TLScontact réservé par l'étudiant (fixé par l'Espace Campus France) ; relevés « des trois dernières années » (depuis la 2ème année secondaire ou depuis le bac) ; motifs d'un avis défavorable donnés par Campus France (il ne motive aucune décision).
- **Ajouté** : fermetures des 31/12 et 01/01, adresses, téléphones et horaires des Espaces, pièces de l'entretien, durée, règle du retard, exemptions d'entretien, étapes du rendez-vous de visa.
- **Retiré car introuvable à la source** : « questions qui reviennent systématiquement », durée de validité de l'avis, « question piège », CV dans les pièces à fournir.
- **Non tranché** : frais de visa. Les pages officielles accessibles donnent 99 € ou 50 € selon le pays ; France-Visas refuse la lecture automatique. Les guides Tunisie le disent. Les autres pages pays affichent encore 50 € ou 99 € : à vérifier à la main.
- **Guide TCF Maroc** : la « règle des 3 mois » devient un conseil, car le reçu ou la convocation suffisent.
- **Relecture** : 09/01/2027 (après la date limite), puis 24/01/2027.

## 2026-12-27 — Algérie : guide, visa, page pays vérifiés ; faux témoignages retirés (branche `seo/guide-algerie-fiabilite`)
- **Référence avant** (GSC, 28 derniers jours) : guide Campus France Algérie 11 clics, 2 420 impressions, position 8,7 ; guide visa Algérie 12 clics, 1 420 impressions, position 7,5 ; article témoignages 15 clics, 928 impressions, position 7,2.
- **Sources lues le 27/12/2026** : Campus France Algérie (paiement, entretien, hors DAP, DAP, tests, calendrier, grille des frais 2026, procédure consulaire), France-Visas (page Algérie, grille des frais), service-public.gouv.fr (F2215, F2713).
- **Témoignages** : les quatre récits n'étaient pas réels (confirmé par le fondateur). Ils sont remplacés par des conseils sourcés, à la même adresse. Conservé : 50 % de travail, alternance (conditions exactes ajoutées), choix de la ville, licence portail santé. Retiré : prénoms, citations, montants et dates inventés, conseils de virement non sourcés.
- **Corrigé car faux** : VFS Global (c'est Capago) ; test de français « si disponible » (B1 obligatoire, convocation refusée) ; validation du VLS-TS (certificat de résidence à demander, sauf mention contraire sur la vignette) ; « plus de 100 000 inscrits, 1er pays d'origine » ; entretien « sans exception » (dispenses publiées) ; avis favorable ou défavorable avec recours auprès de Campus France.
- **Ajouté** : ne pas payer deux fois après une correction, tarif réduit et gratuité, liste officielle des pièces du visa, adresses Capago, délais officiels.
- **Retiré car introuvable à la source** : délais « terrain », passeport valable 18 mois, assurance de 30 000 €, écarts de budget de 150 à 250 €.
- **Frais de visa, tous pays** : 50 € avec la procédure Études en France, 99 € sinon (grille France-Visas). Corrigé dans les guides Tunisie, Maroc, Liban, Cameroun, Côte d'Ivoire, le guide visa général et la source de `regulatory-figures.ts`.
- **Contradictions officielles signalées** : choix définitif au 31 mai ou au 7 juin ; ressources à 615 € sur la page Algérie de France-Visas, alors que 891,80 € s'appliquent.
- **Relecture** : 16/01/2027 (après la date limite).

## 2026-12-28 — Mentors, hôtes et communauté : promesses non tenues retirées (branche `fix/promesses-mentors`)
- **Constat** : 47 guides sont corrigés ; la plupart disaient « Dalili te connecte avec des mentors / des étudiants / des hôtes » alors qu'aucun mentor n'est encore disponible (confirmé par le fondateur le 28/12/2026).
- **Remplacé** : le bloc « Ce que fait Dalili » décrit maintenant ce qui existe : guides, assistant, calendrier, simulateur de budget, comparateur de villes, checklist et fiches universités.
- **Retiré aussi** : rappels automatiques et contrôle du dossier CAF, mise en relation avec des hôtes, « par des étudiants qui sont passés par là » (accueil), « premier mentor » (parcours), mot-clé et description « mentors », communauté Dalili dans la checklist et son PDF, « retours d'expérience des utilisateurs » (À propos), source « Retours d'expérience Dalili » (FAQ Campus France).
- **Conservé** : « Mentors bientôt » sur l'accueil et dans le guide lettre de motivation. Aucune démarche, aucun montant et aucune date n'ont été retirés.
- **Non modifié** : l'étape « Parle à un mentor » de `lib/content/journey.ts`, lue par l'application.

## 2026-12-28 — Checklist d'arrivée : page et PDF sur une seule source (branche `fix/checklist-pdf`)
- **Cause** : la page `/checklist` et son PDF recopiaient chacun leur liste, avec des écarts. Les 32 démarches sont maintenant dans `lib/data/arrival-checklist.ts`, sources et date de relecture comprises.
- **Corrigé (service-public.gouv.fr, relu le 28/12/2026)** : taxe de validation du visa 100 € dans le PDF (il annonçait 50 €) ; plafond de la complémentaire santé solidaire gratuite 10 421 €/an au lieu de 9 720 € (checklist, trois FAQ, `/stats`, dossier de presse) ; passeport valable 3 mois après la fin du visa, délivré depuis moins de 10 ans, au lieu de « 18 mois de validité » ; renouvellement entre 4 et 2 mois avant la fin du visa ; CVEC sur cvec.etudiant.gouv.fr ; Sécurité sociale sur etudiant-etranger.ameli.fr ; carte Avantage Jeune 30 % au lieu de 60 % (sncf-connect.com).
- **Budget** : 3 mois au minimum exigé pour le visa (2 675,40 €) au lieu de « 1 500 € recommandé », sans source.
- **Retiré, faute de source** : délais « 2 à 8 semaines » (numéro de sécurité sociale), « 2 à 4 semaines » (carte Vitale), « 2 à 3 mois » (CAF), « 10-14 semaines en été », assurance « 30 000 € », visite médicale « obligatoire » (remplacée par « si tu reçois une convocation »), marques de banques, d'opérateurs et de sites de logement.
- **PDF** : caractères cassés dans les titres, page 4 presque vide et textes trop pâles corrigés.
- **À vérifier** : le guide OFII affirme que la visite médicale est obligatoire pour les étudiants ; aucune source officielle trouvée.

## 2026-12-28 — Visa stagiaire et visite médicale : deux erreurs corrigées (branche `fix/visa-stagiaire-visite-medicale`)
- **Stage depuis l'étranger** : le guide stage et l'assistant annonçaient un visa « étudiant » pour un stage de 3 à 6 mois. C'est un VLS-TS « stagiaire » quand on est inscrit hors de France (service-public.gouv.fr F17312, vérifiée le 01/12/2026). Nouvelle section : durée, validation de la convention par l'administration (2 mois avant, refus sans réponse sous 30 jours), pièces, 615 €/mois, prolongation. Les deux questions de FAQ concernées sont corrigées.
- **Visite médicale** : quatre guides la disaient obligatoire pour les étudiants. L'article R. 431-18 du CESEDA (en vigueur depuis le 16/06/2025) les en dispense. Retirés : contenu de l'examen et « carnet de santé OFII ». Gardé : que faire en cas de convocation.
- **Retiré** : « Dalili aide à trouver des stages » (service inexistant).
- **Non vérifié** : la règle de visite médicale pour les étudiants algériens (accord de 1968), signalée comme telle dans le guide.

## 2026-12-28 — Cameroun : ce qui reste ouvert après le 15 décembre (branche `fix/cameroun-fiabilite`)
- **Constat** : le guide et la page pays mettaient en tête la date limite passée de la Licence 1, sans dire quoi faire ensuite.
- **Ajouté** : formations encore ouvertes (BUT et bac+2 et plus avant le 01/02/2027, Parcoursup du 18/01 au 01/04, CampusArt jusqu'au 28/02), procédure pré-consulaire, autorisation de paiement imprimée, originaux gardés jusqu'à l'entretien, 72 heures pour prendre rendez-vous, un seul rendez-vous de visa, nombre de choix (3, 2 ou 7), numéro unique 686 133 333, dépôt du visa à Garoua, frais de service du visa 41 €, dispenses des boursiers.
- **Corrigé car faux** : TCF-DAP à « environ 150 € » avec « B2 minimum » (71 000 FCFA, sans niveau publié) ; CPGE par Campus France (Parcoursup, puis procédure pré-consulaire) ; « environ 8 000 étudiants » (10 880 en 2023-2024, 10ᵉ pays) ; BGF attribuée au gouvernement camerounais ; « seul pays francophone » à deux systèmes ; frais payés « Yaoundé ou Douala au choix ».
- **Retiré, introuvable à la source** : délais de 6 à 12 semaines, de 4 et de 5 mois ; casier judiciaire et acte de naissance (absents des listes officielles) ; tableau d'équivalences du GCE par nombre de matières ; « 75 % du territoire » ; adresse de l'ambassade (le dépôt se fait chez TLScontact) ; aides des régions sans précision.
- **Contradictions officielles signalées** : DAP au 15/01/2027 (ministère) ou au 15/12/2026 (Campus France Cameroun) ; ressources à 877 € dans la liste locale, 891,80 € depuis le 01/12/2026.
- **Checklist** : « 28 points » remplacé par le nombre réel (32) sur quatre pages pays et les images de partage.
- **Sources lues le 28/12/2026** : Campus France Cameroun (calendrier, procédure, paiement, pré-consulaire, boursiers, pièges, contacts, listes de pièces), France-Visas Cameroun, chiffres clés Campus France 2025. Page des tarifs de TLScontact non lue (contrôle anti-robot).
- **Relecture** : 18/01/2027 (ouverture de Parcoursup), puis 02/02/2027.

## 2026-12-28 — Sénégal : date limite, éligibilité et visa vérifiés (branche `fix/senegal-fiabilite`)
- **Date limite** : la page « Check-list de l'étudiant » de Campus France Sénégal (mise à jour le 20/11/2026) annonce la clôture au 15/01/2027 et les paiements jusqu'au 20/01/2027. Son calendrier (01/10/2026) et l'outil checklist.campusfrancesenegal.fr (01/11/2026) affichent les 15 et 19/12/2026. Retenu : janvier, page la plus récente et même date que le ministère, avec la contradiction signalée partout et le conseil de déposer sans attendre.
- **Calendrier commun** (`campus-france-calendar.json`) : Sénégal modifié ; dates des autres pays et du ministère relues le 28/12/2026, sans changement.
- **Corrigé car faux (guide visa)** : frais Campus France « environ 70 € » (85 000 FCFA) ; Campus France « 2 place de l'Indépendance » (Km 1, avenue Cheikh Anta Diop) ; VFS « Immeuble Fahd » (immeuble ATRYUM, route de Ouakam) ; bourse Eiffel « 1 500 € » (1 200 € en master) ; master « à candidater directement » (Études en France si la formation est connectée) ; « admission avant Campus France ».
- **Corrigé car faux (guide Campus France)** : entretien pour tous (dispenses prévues) ; BFEM et acte de naissance « systématiquement demandés » (absents de la liste officielle) ; antenne de Ziguinchor (Alliance française, avenue Djignabo, ancienne adresse signalée).
- **Ajouté** : conditions d'éligibilité (L2 exclue, bac 2025 sans diplôme exclu, ANAQ-Sup, bac arabe B2), formations connectées ou non, une seule correction autorisée, 5 ans d'inéligibilité en cas de faux, pièces par niveau, règle de l'alternance, frais VFS de 15 000 FCFA, bourses de master ouvertes jusqu'au 29/01/2027.
- **Retiré, introuvable à la source** : délais « 4 à 8 semaines » et « réels », passeport valable 18 mois, assurance de 30 000 €, « plus de 15 000 étudiants » (16 955 en 2023-2024), « procédure plus rapide qu'au Maghreb », montants de la bourse sénégalaise (600 à 800 €), taux et recours sur l'avis défavorable, deux questions d'entretien redondantes, valorisation des séries du bac.
- **Délais par pays** : retirés des FAQ `/faq/visa-etudiant-france` et `/calendrier`, remplacés par le conseil de France-Visas.
- **Relecture** : 04/01/2027 (date limite), puis 16/01/2027.

## 2026-12-28 — Côte d'Ivoire : guide et page pays vérifiés à la source (branche `fix/cote-ivoire-fiabilite`)
- **Dates 2027** : toujours non publiées par Campus France Côte d'Ivoire au 28/12/2026. Ajout du calendrier de la rentrée 2026 (PDF d'octobre 2025) comme repère, présenté comme celui de l'an dernier : 06/12/2025 (Licence 1, architecture), 22/01/2026 (autres niveaux), entretien 06/03, réponses 30/04, choix 31/05. Le calendrier commun garde `published: false`.
- **Corrigé car faux** : « un seul bureau, à Abidjan » et l'obligation de s'y déplacer (antenne de Bouaké, qui fait passer les entretiens ; aussi corrigé dans `/faq/campus-france`, avec les 4 antennes du Sénégal) ; Sénégal « 1 bureau » ; passeport de 18 mois (3 mois après la fin du visa) ; dépôt du visa au consulat (VFS Global, Zone 3) ; coût total sans les 19 000 FCFA de VFS.
- **Ajouté** : pièces par niveau (liste officielle de 2021, datée comme telle), règle de la scolarité centrale, duplicata DECO, formule à 110 000 FCFA facultative, deux corrections au plus, frais valables pour une admission privée la même année, écoles non connectées et rentrée décalée, coordonnées et horaires VFS, mise en garde contre les intermédiaires.
- **Contradictions officielles signalées** : 30 jours (calendrier d'octobre 2025) ou 45 jours (page de mars 2025) avant la rentrée pour les écoles non connectées, 45 conseillés ; 615 € affichés par le bureau (ancien montant, 891,80 €).
- **Retiré, introuvable à la source** : délais « 3 à 5 mois », « 8 à 18 semaines » et « 6 à 12 semaines » ; attestation DENA ou DEANS, extrait ANASUR, casier judiciaire, assurance santé de 3 mois ; « première destination », bourses de la région Île-de-France et d'Auvergne-Rhône-Alpes, « aide à la mobilité » de Campus France. Tableau comparatif Maroc et Sénégal retiré : chiffres faux ou sans source, chaque pays a son guide.
- **Relecture** : 04/01/2027 (publication des dates 2027), puis 18/01/2027.

## 2026-12-28 — TCF Sénégal : dispense, prix et sessions vérifiés (branche `fix/tcf-senegal-dispense`)
- **Erreur majeure corrigée** : le guide disait que le TCF est nécessaire aux Sénégalais, « francophonie ou non ». La notice officielle de la DAP 2027-2028 (cerfa 50845#26, p. 5 et 7) dispense les ressortissants des pays où le français est langue officielle à titre exclusif ; le Sénégal et la Côte d'Ivoire y figurent. Exception propre à Campus France Sénégal : bac arabe L-AR, niveau B2.
- **Prix corrigés** : TCF tout public complet 150 000 FCFA (« 50 000 à 60 000 »), TCF Canada 150 000 (« 60 000 à 70 000 »), DELF B2 100 000 (« 60 000 à 70 000 »). Relevés dans Chrome sur ifs.sn le 28/12/2026 (prix chargés par script, invisibles avec curl).
- **Centre corrigé** : « Alliance Française de Dakar, 3 rue Parchappe, affrancaise.sn » remplacée par l'Institut français du Sénégal, qui vend les sessions ; Kaolack ajouté.
- **Retiré, introuvable à la source** : sessions tous les deux mois, résultats en 15 jours, B2 minimum pour la plupart des formations et C1 pour les grandes écoles, affirmations sur les points faibles des Sénégalais.
- **Reporté** : dispense dans le guide Campus France Sénégal, le guide Côte d'Ivoire et `/faq/visa-etudiant-france` (qui annonçait à tort « 677 = C1 » ; le C1 va de 500 à 599).
- **À faire** : étape « TCF » du parcours (`lib/content/journey.ts`, lue par l'app), présentée comme commune à tous les pays.
- **Relecture** : 21/01/2027 (nouvelles sessions).

## 2026-12-28 — Parcours : dispense du test de français (branche `fix/parcours-dispense-tcf`)
- `lib/content/journey.ts`, étape `tcf` (lue par l'app via `journey.json`) : le test n'est plus présenté comme demandé à tous. Dispenses de la notice officielle de la DAP 2027-2028 (Sénégal, Côte d'Ivoire, études secondaires en français, DELF B2 ou DALF) ; règles propres du Maroc, de l'Algérie et de la Tunisie rappelées. Nouvelle première action « Vérifie si tu en es dispensé ».
- Étape `campus-france` : attestation de français « si elle est demandée ». Guides Côte d'Ivoire et Cameroun ajoutés à l'étape `tcf`.
- Contrat : aucune clé renommée ni supprimée, aucune échéance modifiée ; `JOURNEY_VERSION` 2026-12-28. `tcfRequired` par pays était déjà juste. Accord du fondateur : 28/12/2026.

## 2026-12-28 — Accueil : premier écran « billet » (branche `feat/accueil-billet`)
- **Avant (mesuré en ligne)** : page visible après environ 4,2 s sur ordinateur à la première visite (intro du logo) ; section d'ouverture de 3 780 px sur ordinateur et 1 688 px sur téléphone, presque vide au défilement ; aucun outil utilisable au premier écran.
- **Après** : un seul écran. Le visiteur choisit son pays, un billet affiche la date limite officielle, les jours restants, la source et la date du relevé, puis mène au guide et au calendrier. Données : `campus-france-calendar.json` par `lib/home-deadlines.ts`, aucune date écrite dans le composant. Pays sans date publiée (Côte d'Ivoire) : « non publiée ». Sénégal : « date à confirmer ».
- **H1** : « TON GUIDE POUR LA FRANCE. » devient « Ton guide pour étudier en France », visible sans défiler.
- **Intro** : raccourcie de 2,1 s à 1,25 s, et passée au premier geste.
- **Retiré** : grand titre révélé au défilement, et maquettes de l'app (« Bientôt disponible »), qui montraient des mentors alors qu'il n'y en a pas encore. `components/DALILIPhones.jsx` et ses images sont gardés, inutilisés.
- **Bandeau de mesure d'audience** : plus compact, il ne cache plus le résultat. Refuser et Accepter gardent le même poids.
- **Mesure** : clics `billet_pays` et `billet_guide` (emplacement = pays, aucune donnée personnelle).

### Accueil, deuxième version (28/12/2026, en attente de validation)
- **Bug corrigé** : l'intro plein écran du logo faisait apparaître la page, la cachait, puis la remontrait. Elle est supprimée ; le logo s'assemble dans la barre du haut sans rien cacher.
- **Nouveau** : traversée animée de la nuit au lever du jour sur Paris (`CrossingScene`, nuages rendus en 3D avec Blender, défilement réversible, image fixe si l'utilisateur réduit les animations), « Ton trajet » (textes de `lib/content/journey.ts`), questions qui préremplissent l'assistant, FAQ et guides en listes, drapeaux dessinés (les emojis drapeaux ne s'affichent pas sous Windows).
- **Loyer** : l'outil de l'accueil n'utilise plus d'estimation Dalili. Loyer au m² de la Carte des loyers 2025 (ANIL, ministère, appartements de 1 ou 2 pièces, charges comprises, non meublés ; données dans `lib/data/rents-2025.json`, relevées le 28/12/2026) comparé aux ressources exigées pour le visa. Calcul limité à la surface de référence de l'indicateur (37 m², seul ou à deux) : l'appliquer à un petit studio sous-estimerait le loyer. Paris, Lyon et Marseille : arrondissement le moins cher et le plus cher.
- **FAQ corrigée à la source** : l'inscription à la Sécurité sociale n'est pas automatique (ameli.fr, 19/01/2026) ; validation du VLS-TS sous 3 mois, 100 €, et 891,80 € par mois (service-public, F2231, 18/12/2026) ; APL (F12006, 01/07/2026) ; Crous (trouverunlogement.lescrous.fr). Chaque réponse affiche sa source.
- **Retiré, sans source** : « 2 à 4 mois de délai » pour le visa, NISS « par courrier », aides « jusqu'à 200 € », loyers Crous « 160 à 400 € » et DSE « entre janvier et mai » (le guide Crous donne les dates de service-public), « sans justificatif » pour N26 et Revolut, « compte français indispensable », « ouvre ton compte en 48h », classement de plateformes de logement « les plus fiables », promesses « Dalili vérifie ton dossier » et « Mentors bientôt ».
- **Section partenaires retirée** : ses boutons n'avaient aucun lien.
- **Parcours (lu par l'app)** : résumé de l'étape `banque`, un compte « français » n'est plus dit indispensable. Aucune clé modifiée.

## 28/12/2026 — Tout le site dans la même identité

**Idée** : chaque page commence la nuit, traverse les nuages, puis se lit en plein jour. Une information vérifiée porte toujours le même talon de source.

- Composants communs : `PageTop` (haut de page), `SourceStub` (talon de source), `ReadingFlight` (l'avion avance avec la lecture), `QaList`, `SearchField`, `CountryPass` (billet du pays). Couleurs en variables : nuit dans `:root`, jour dans `.day` (`app/globals.css`).
- Accueil : « Après le loyer » montre le mois en 30 cases et ce qu'il reste par jour ; « Des réponses, avec la source » donne la réponse courte en grand, le détail, puis le talon. Le JSON-LD FAQ reprend la réponse courte.
- Guides (`/blog`) : recherche, choix du pays, listes par thème au lieu de 77 cartes. Tous les liens restent dans le HTML.
- Villes : classement par loyer officiel (Carte des loyers 2025, ANIL), Caen ajoutée (15,96 €/m², INSEE 14118).
- Outils : le calendrier s'affiche dès le choix du pays ; le simulateur passe seul à la question suivante ; la checklist se coche dans la page (cases gardées sur l'appareil, rien n'est envoyé).
- Page 404 utile (`app/not-found.tsx`).

**Retiré, et pourquoi**
- Pages villes : tableau « Coût de la vie » (chambre Crous, studio, colocation, budget minimum et maximum) et minimums affichés sur `/villes` : montants sans source, le même « 480 €/mois » pour des villes très différentes. Remplacé par le loyer officiel et les liens Crous et transports. Les données restent dans `lib/cities.ts` (lues par l'app).
- Listes `/villes` et `/universites` : nombre d'étudiants, part d'étrangers et budget minimum par carte, sans source.
- `/a-propos` : pastilles et cartes de chiffres, texte conservé.
- Comparateur : mention « meilleur » quand deux villes sont à égalité.
- `/stats` : « Tous les chiffres vérifiés » et « Mise à jour juin 2026 », inexacts.

**Reste à sourcer** : montants des villes et universités dans les guides longs, comparateur et simulateur ; notes « sur 5 » ; délais de visa et fourchettes Crous et CAF de `/stats`.

### Version simplifiée (28/12/2026, en attente de validation ; remplace la mise en forme décrite ci-dessus)
- **Accueil** : 5 parties au lieu de 10, environ 6 300 px au lieu de 10 500 sur ordinateur. Une seule scène (`CrossingScene`) : la nuit et le billet, les nuages, puis les quais de Paris (photo `villes/paris.webp`). Le billet montre le Maroc par défaut, un vrai exemple au lieu de cases vides.
- **Typographie** : une seule famille, DM Sans, titres en minuscules. Bebas Neue et Montserrat retirées, fichiers compris.
- **Barre du haut** : Guides, Calendrier, Budget, Villes, Universités, et un bouton « Ma checklist ». Elle prend la couleur de la page. « Rejoindre » passe en bas de l'accueil et dans le menu du téléphone ; « À propos » dans le menu du téléphone et le pied de page.
- **Pied de page** : bande défilante et fond d'étoiles animé supprimés, tous les liens gardés.
- **Calendrier** : tableau des pays en fiches sur téléphone.
- **Sections retirées de l'accueil, contenu reporté** : preuves (891,80 € dans le budget et la FAQ, 964 h en nouvelle question de FAQ, dates dans le billet, « on l'écrit au lieu de deviner » en tête de FAQ, mention d'affiliation en pied de page) ; assistant (bouton en tête de FAQ) ; quatre guides mis en avant (accessibles depuis « Ton trajet » et `/blog`).

## 2026-12-28 — Refonte des pages Villes, Universités, Budget, Calendrier, Guides (non déployé)
- **URL** : `/villes`, `/universites`, `/simulateur`, `/calendrier`, `/blog`. Title, meta, canonical, JSON-LD et FAQ inchangés. H1 modifiés : `/villes` « Où étudier en France ? », `/universites` « Quelle université en France pour toi ? », `/blog` « Trouve ton guide » (à relire à J+28).
- **Fichiers** : `app/voyage.css`, `components/Photo.tsx`, `components/PhotoFade.tsx`, `components/villes/CityStage.tsx`, `components/villes/CityList.tsx`, `components/universites/UniversityList.tsx`, `components/blog/GuideFinder.tsx`, `components/CalendrierOutil.tsx`, `components/SimulateurBudget.tsx`, `lib/photo.ts`, `lib/use-count.ts`.
- **Images** : `public/images/4k/` (14 villes en 3840 px, 14 universités en 2560 px, plus 480, 960 et 1920). Agrandissement par IA (Photoshop) des photos de 1200 px, logo incrusté retiré. Les originaux `public/images/villes` et `universites` restent en place (images Open Graph, application). Nuages recalculés en 3840 px.
- **Contenu retiré** : aucun. La phrase « Le budget varie du simple au triple selon la ville », non sourcée, est remplacée par la définition des prix affichés. Le tableau des 14 universités est replié sous « Voir les 14 universités dans un tableau ». Les étapes du calendrier sont triées par date de fin.
- **À sourcer** : budgets mensuels et classements QS du comparatif des universités, repris tels quels.
