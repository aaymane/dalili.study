# Sprint 9 : préparer le lancement de Dalili App

Rédigé le 03/12/2026 à partir de l'état réel :
- `~/Desktop/dalili-app` : `docs/ETAT.md` du 02/12, `app.json`, `eas.json`, `package.json`, écran d'inscription (lecture seule) ;
- ce dépôt et la production ;
- la base `dalili.web` (agrégats seulement).

Le code de l'app se modifie **dans une session ouverte sur `dalili-app`**, jamais depuis ce dépôt. Ce dépôt porte la partie site : pages légales, `.well-known`, admin, emails, routes `api/v1`.

Règles inchangées : aucune migration, dépense ni écriture en base sans feu vert ; contrats d'API en ajout seulement ; mesure SEO le 06/01/2027.

## 1. Ce qui fonctionne aujourd'hui

« Code » = écrit et vérifié dans le simulateur ; « prod » = migration appliquée et route en ligne ; « appareil » = testé sur un vrai téléphone.

| Fonctionnalité | Code | Prod | Appareil |
|---|---|---|---|
| Contenu du site dans l'app (78 guides, parcours, chiffres, instantané hors ligne) | ✅ | ✅ contrat d'API vérifié le 03/12 | ✅ |
| Compte : email + mot de passe, code à 6 chiffres ; Google et Apple masqués | ✅ | ⚠️ envoi des codes à vérifier (§2, B3) | ✅ comptes de l'équipe |
| Onboarding (4 questions) ; parcours, billet, chemin, tampon « FAIT », volets du matin, tableau des arrivées | ✅ | — | 🟡 fluidité non mesurée sur iPhone |
| Dalili IA (cerveau du site, sources, cartes « Ouvrir l'étape », voix, signalement) | ✅ | ✅ | 🟡 quota (429) et voix à tester |
| Mentorat : charte, documents, validation admin, demandes, avis | ✅ | ✅ | ❌ test à deux comptes |
| Messagerie, appels vidéo Daily (salle privée, 15 min avant) | ✅ | ✅ | ❌ appel réel à deux |
| Communauté : groupes, publications, commentaires, cœurs, signaler et bloquer | ✅ | ✅ 02/12 | ❌ |
| Coffre de documents : scanner, Face ID, échéances | ✅ | ✅ | 🟡 |
| Notifications : push sur iPhone, rappels locaux | ✅ | ✅ webhook | 🟡 ; ❌ Android (pas de Firebase) |
| Mode sombre, français / arabe / anglais (de droite à gauche), grand texte | ✅ | — | 🟡 arabe à faire relire |
| Statistiques PostHog après accord | ✅ | ⚠️ clé absente de l'environnement EAS « production » | — |
| Suppression du compte dans l'app | ✅ | ✅ testée le 22/10 | ✅ |
| Tests | 66 tests de l'app (08/11) ; 429 tests de sécurité des migrations (02/12) ; site : 28 tests et CI | | |

Côté base au 03/12 : 4 comptes (équipe), 3 téléphones inscrits aux notifications, 76 inscrits sur la liste d'attente.

## 2. Bloquants avant publication

| # | Bloquant | Constat | Qui | Dépôt |
|---|---|---|---|---|
| B1 | Comptes développeur | Apple Developer (99 $/an) et Google Play Console (25 $ une fois) : rien dans les docs ne montre qu'ils existent. **Dépense à décider.** | Fondateur | — |
| B2 | Build de production | `eas.json` n'a ni profil `production` ni `submit` ; version 0.1.0, aucun numéro de build. À ajouter : profil `production` (canal `production`, `autoIncrement`, `cli.appVersionSource: remote`) et `eas submit`. | Session app | app |
| B3 | Codes de connexion par email | Selon la documentation de Supabase, son service intégré n'envoie qu'aux membres de l'équipe, avec quelques messages par heure. Vérifier Dashboard › Authentication › SMTP. S'il est vide, un étudiant ne reçoit pas son code : brancher Resend en SMTP (offre gratuite) et régler la délivrabilité (SPF, DKIM, DMARC). | Fondateur (tableau de bord), puis site | site |
| B4 | Conditions d'utilisation | L'inscription fait cocher « conditions d'utilisation » et « politique de confidentialité », mais ce texte n'est pas un lien, et le site n'a aucune page de conditions. Apple exige des conditions qui interdisent les contenus inacceptables pour une app où l'on publie (règle 1.2). | Site : page `/conditions` ; app : liens | les deux |
| B5 | Politique de confidentialité de l'app | `/confidentialite` décrit le site, pas l'app : mentorat, messages, appels Daily, coffre, photos, notifications, PostHog, IA. Les stores exigent une URL complète, plus les déclarations App Privacy et Play « Sécurité des données ». | Site | site |
| B6 | Règle des mineurs (A, B ou C) | Non décidée ; elle conditionne la classification par âge, le mentorat et la visibilité des photos. | Fondateur | — |
| B7 | Modération sous 24 h | Apple veut une action rapide sur un signalement. L'admin doit montrer la copie du texte et un lien vers la publication, et permettre de la retirer ; désigner qui surveille. | Site + fondateur | site |
| B8 | Android | Aucun build réussi depuis le correctif du 29/10 ; pas de `google-services.json`, donc pas de push. Le Maghreb est surtout sur Android. | Session app | app |
| B9 | Clés exposées | `SUPABASE_SECRET_KEY`, `RESEND_API_KEY` et `ANTHROPIC_API_KEY` ont circulé sur d'anciens aperçus Vercel : les régénérer et supprimer ces aperçus. | Fondateur | — |
| B10 | Compte de démonstration pour la revue | Apple et Google exigent des identifiants pour tester une app avec connexion. Créer un compte « revue » (jamais dans un fichier commité). | Fondateur | — |
| B11 | Campagne de tests sur appareils | Points ❌ du §1, à deux téléphones. | Fondateur + session app | app |

Points d'attention, sans bloquer :
- **Bibliothèque des appels :** `react-native-background-timer`, exigée par Daily, n'est plus maintenue, et il n'y a pas d'appel en arrière-plan sur iPhone (CallKit). À indiquer dans la fiche.
- **Manifeste de confidentialité iOS :** surveiller les avertissements Apple (ITMS-91053) au premier envoi.
- **Plan gratuit de Supabase :** 1 Go de stockage pour tout le projet (coffre, photos), aucune sauvegarde automatique. Décider avant d'ouvrir largement.
- **Suivi des plantages :** aucun outil installé. Au minimum, les rapports d'App Store Connect et de Play Console ; Sentry (offre gratuite) demanderait un nouveau build.
- **Google Play :** un compte personnel récent doit d'abord faire tourner un test fermé (12 testeurs pendant 14 jours, selon les règles actuelles de Google, à vérifier dans Play Console). À prévoir dans le calendrier.

## 3. Tests nécessaires avant la soumission

1. **Deux téléphones, deux comptes :**
   - étudiant ↔ mentor : demande, acceptation, messages, appel vidéo, avis ;
   - signaler, bloquer, débloquer ;
   - notifications, et ouverture du bon écran depuis l'alerte.
2. **Android :** un téléphone de milieu de gamme, avec démarrage à froid, parcours, billet, scanner et appel.
3. **Accessibilité :**
   - VoiceOver et TalkBack sur l'inscription, le parcours et l'IA ;
   - grand texte ;
   - « Réduire les animations » ;
   - arabe de droite à gauche.
4. **Réseau :** mode avion (instantané des guides), connexion lente, reprise d'envoi.
5. **Sécurité :**
   - `npm run test:migrations` (429 tests) ;
   - accès croisé sur `/api/v1/account`, `/call` et `/notify` avec le jeton d'un autre compte : 403 attendu ;
   - limites (quota de l'IA, signalements) ;
   - suppression du compte : plus rien d'orphelin, coffre vidé.
6. **Conformité :**
   - parcours de l'examinateur avec le compte de revue ;
   - suppression du compte depuis l'app ;
   - liens vers les conditions et la confidentialité ;
   - signaler et bloquer depuis une publication.
7. **Site :** `contract:check` en CI (déjà), réponses de l'assistant sur 10 questions types de l'app.

## 4. Sécurité : liste de contrôle du lancement

- Régénérer les 3 clés exposées (B9) ; secrets uniquement dans Vercel Production et dans les environnements EAS.
- Envoi des codes par SMTP dédié, avec limites raisonnables (B3).
- La protection contre les mots de passe divulgués est une option payante de Supabase : garder un mot de passe long et les limites de tentatives, ou privilégier la connexion par code.
- Admin : jeton partagé aujourd'hui ; un compte par associé plus tard (traçabilité des décisions de modération).
- Sauvegarde complète avant le lancement et avant chaque migration (plan gratuit).
- Session chiffrée, coffre verrouillé par Face ID, suppression du compte, signaler et bloquer : faits.

## 5. Onboarding

Parcours actuel : écran d'accueil de nuit → inscription (email, mot de passe, conditions) → code à 6 chiffres → 4 questions → parcours.

Le maillon fragile, c'est le code par email (B3) : la délivrabilité est à régler avant toute campagne.

Pour relier le site et l'app **sans migration** :
- **Liens universels** (`apple-app-site-association` et `assetlinks.json` sur dalili.study, `associatedDomains` et `intentFilters` dans l'app, nouveau build). Ils ouvrent l'app depuis les outils du site avec des paramètres publics (pays, rentrée, ville).
- **Préremplissage avec confirmation** : l'app préremplit l'onboarding à partir de ces paramètres et demande confirmation. Aucune donnée personnelle ne transite.

La continuité complète (historique du site après le code) dépend de `tool_results` et de `claim_site_history()` (jalon M5), en attente.

Mesure :
- onboarding terminé / inscriptions ;
- première étape cochée sous 24 h ;
- première question à l'IA ;
- rétention à J1 et à J7 (PostHog, après accord).

## 6. ASO (fiches des stores)

| Champ | Proposition | Limite |
|---|---|---|
| Nom (iOS et Play) | DALILI : Étudier en France | 26 / 30 |
| Sous-titre iOS | Visa, Campus France, logement | 29 / 30 |
| Mots-clés iOS (sans répéter le nom ni le sous-titre) | `etudiant,tcf,crous,caf,carte vitale,titre sejour,ofii,maroc,algerie,tunisie,senegal,cameroun` | 92 / 100 |
| Description courte Play | Ton parcours Campus France, visa et arrivée en France, pas à pas, avec l'IA. | 76 / 80 |
| Catégories | Éducation (principale), Voyages (secondaire, iOS) | |
| Langues de la fiche | Français, arabe, anglais | |

Ces mots viennent des requêtes réelles du site (Search Console), comme TCF Tunisie, Campus France et visa.

Captures d'écran (6, avec une phrase de bénéfice chacune, en français puis en arabe) :
1. le billet et le compte à rebours ;
2. le parcours avec les dates officielles de son pays ;
3. Dalili IA avec ses sources ;
4. le coffre de documents avec Face ID ;
5. les mentors vérifiés et l'appel vidéo ;
6. la communauté par ville.

Demande de note : après un moment positif (tampon « FAIT » d'une phase), au plus une fois par trimestre (`expo-store-review`, nouveau build).

## 7. Stratégie de lancement

1. **Sprint 9 (maintenant → mi-décembre) :**
   - décisions B1, B6 et B10 ;
   - site : B3 à B5 et B7 ;
   - app : B2, B8 et liens universels ;
   - builds internes iOS et Android.
2. **Bêta fermée (mi-décembre → début janvier) :**
   - 20 à 30 étudiants de la liste d'attente et 2 à 5 mentors ;
   - TestFlight externe et test fermé Play, qui couvre aussi la règle des 14 jours si elle s'applique ;
   - suivi : plantages, onboarding terminé, signalements.
3. **Lancement public, après la mesure SEO du 06/01/2027 :**
   - une app déjà testée pendant la campagne Campus France 2027 ;
   - email à la liste d'attente (une fois la délivrabilité réglée) ;
   - sur le site : bannière de l'App Store et « Continuer dans l'app » sur les résultats des outils, ajoutés après le 06/01 pour ne pas fausser la mesure ;
   - partenaires (liste privée de 20, 5 messages prêts) et presse avec des données (ressources exigées pour le visa, coût par ville).
4. **Indicateurs :**
   - installations ;
   - onboarding terminé ;
   - rétention à J1 et J7 ;
   - étapes cochées ;
   - questions à l'IA ;
   - demandes de mentorat ;
   - sessions sans plantage au moins 99,5 % ;
   - note sur les stores ;
   - délai de traitement des signalements.

## 8. Décisions attendues du fondateur

1. Comptes Apple et Google Play (dépense), et type de compte Play (personnel ou organisation).
2. Règle des mineurs (A, B ou C) et âge minimum de l'app.
3. SMTP dédié pour les codes (Resend, offre gratuite) et régénération des 3 clés.
4. Qui traite les signalements sous 24 h.
5. Connexion Google et Apple au lancement ou plus tard. Proposition : plus tard ; si Google revient, Apple devient obligatoire (règle 4.8).
6. Plan Supabase au lancement public (stockage, sauvegardes).
7. Date cible de la bêta et du lancement public.
