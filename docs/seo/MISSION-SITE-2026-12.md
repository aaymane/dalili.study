# Mission « finir dalili.study » — journal et bilan (21/12/2026)

Décision du fondateur : terminer le site avant de reprendre `dalili-app`. Ce fichier est séparé de `SEO-CHANGELOG.md`, déjà modifié par la PR #28.
Branche : `fix/dates-campus-france-prolongees`, partie de `main` (6e45b6f).

## 1. Ce qui a été corrigé dans cette branche

### Dates Campus France (urgent)
- DAP reportée au **15/01/2027** : ministère, Maroc, Algérie, Liban. Tunisie : **08/01/2027**.
- Sénégal et Cameroun : leurs bureaux affichent encore le 15/12/2026, les deux dates sont expliquées. Côte d'Ivoire : non publié au 21/12/2026.
- Propagé partout depuis `campus-france-calendar.json` : article calendrier, `/calendrier`, guides pays, FAQ, app (`journey.json › official`), base de l'assistant.

### Procédures
- DAP et Parcoursup étaient confondus dans 13 pages : corrigé, guide Parcoursup réécrit.
- PASS et L.AS remplacés par la licence portail santé à la rentrée 2027 : guide réécrit, 25 pages alignées.
- **Refus de visa** : le site annonçait 2 mois et un recours au consulat. Le délai officiel est de **30 jours**, devant la commission de recours (CRRV), étape obligatoire avant le tribunal (Service-Public F16162, vérifié le 09/10/2026). Corrigé dans 5 pages : guide du refus, guides Tunisie et entretien Algérie, FAQ visa et FAQ Campus France.
- Point non tranché par les sources : silence du consulat = refus après 2 mois (F16162) ou 30 jours (annuaire de la CRRV). La page donne les deux.
- Aussi corrigés : Complémentaire santé solidaire, ENIC-NARIC, aide contre le harcèlement, liens officiels morts.

### Informations retirées, et pourquoi
| Retiré | Raison | Remplacé par |
|---|---|---|
| « Parcoursup seule voie en L1 », dates 2025 et 2026 | faux ou périmé | règle DAP / Parcoursup sourcée |
| Taux de réussite PASS (17 %, 20-25 %, 50-70 % d'élimination) | sans source | chiffres SIES nationaux |
| Tableau « taux de refus VISALE par ville » (15 à 50 %) | attribué à une « communauté Dalili », invérifiable | niveau de tension du marché, mêmes villes, même conseil |
| « GarantMe accepté dans 90 % des cas » | chiffre commercial non sourcé | formulation sans chiffre |
| « 15-25 % » et « 15-20 % » de chances en recours, « moins de 5 % », « 95 % des consulats » | aucune source | mention qu'aucun taux officiel n'est publié |
| Refus de visa « enregistré dans le SIS » | non vérifié | ce que Service-Public dit du fichier des visas |
| « 70 % des alternants embauchés », « meilleurs taux d'acceptation » (Sénégal), « top 5 % » | sans source | formulation sans chiffre |
| Avis favorables Liban « 75 à 80 % » | sans source | « aucun taux publié » |
| « Les membres de la communauté Dalili partagent… » (2 pages TCF) | cette communauté n'est pas ouverte | ce que le site fait réellement |

### Expérience
- Accueil : ce que fait Dalili et deux boutons (« Mes dates limites », « Poser ma question ») dès le premier écran.
- Intro du logo réservée aux connexions rapides. Texte lisible à **2,2 s** sur 4G lente simulée ; la première version de cet écran l'affichait à 5,5 s.
- Articles : le sommaire disparaissait au défilement sur ordinateur, il suit maintenant la lecture. Sur mobile il n'existait pas : ajouté, repliable. Les titres ne passent plus sous la barre.
- Navigation : vrais liens, Échap, menu tablette, lien d'évitement fonctionnel, contrastes, tailles de texte, tableaux défilables, comparateur partageable par lien.
- Outil `node scripts/ux-audit.mjs --base <url> --out <dossier> --view mobile|desktop` : débordements, contrastes, CLS, LCP, erreurs console.

### Confidentialité
- Nouvelle section « Assistant IA » : ce qui part chez Voyage AI et Anthropic, ce qui est gardé, ce qui est masqué. La phrase « jamais partagées avec des tiers » était inexacte.

## 2. Contrôles
- Lint, types, build, 28 tests, contrat de l'API de l'app, cohérence du contenu : OK.
- 133 pages sur 133 sans problème SEO technique.
- 48 vues (24 mobile, 24 ordinateur) : 0 point à traiter, CLS 0.
- 10 parcours mobiles réels, sans envoi de formulaire : OK.
- Production mesurée sur mobile, 4G lente simulée : accueil 1,8 s, articles 1,8 à 1,9 s, `/blog` 2,6 s.
- Non testé : envoi réel d'un formulaire et qualité des réponses de l'assistant après resynchronisation.

## 3. Mesures de départ (Search Console, 21/12/2026)
| Indicateur | 28 derniers jours | 28 jours d'avant |
|---|---|---|
| Clics | 1 280 | 838 |
| Impressions | 129 000 | 80 600 |
| Position moyenne | 7,8 | 7,9 |
| Clics depuis l'IA générative de Google | 514 | non relevé |

- 109 pages indexées, 44 non indexées, dont une vingtaine de vraies pages : 9 villes, 2 universités, 9 guides.
- Pages lues le plus souvent dans les réponses IA : bourses Sénégal, compte bloqué, guide médecine.
- Requêtes à fort volume et peu de clics (position 7 à 9) : « campus france maroc / sénégal / tunisie » (12 000 impressions, 16 clics). L'internaute cherche surtout le site officiel : gain limité.
- Requêtes gagnables : « paiement campus france » (648 + 248 impressions, 0 clic), « campus france date limite 2027 » (269, 0 clic), « calendrier campus france 2027 » (325, 0 clic), « ameli etudiant etranger » (262, 0 clic), « bourse france senegal 2027 » (138, 5 clics).
- « recours visa étudiant france » et « différence refus visa campus france » : 44 impressions, 0 clic, page désormais corrigée.

## 4. Bilan des 8 chantiers
| Chantier | Terminé | Reste à faire | À vérifier |
|---|---|---|---|
| 1. Assistant | lot de compréhension validé, coûts mesurés, sources nettoyées | guides `sim`, `assurance`, `arrivee` ; doublons (KB-001) ; mots courts (PRD-004) ; bouton d'avis | réponses en production après fusion et resynchronisation |
| 2. SEO | technique 133/133, images de partage, métas trop longues des guides retouchés | une vingtaine de pages à réindexer ; requêtes « paiement » et « date limite 2027 » ; suffixe des titres | effet du sprint 7, le 06/01/2027 |
| 3. GEO | encadrés sourcés, mesure mensuelle gratuite trouvée | page méthode et auteurs (GEO-002), baromètre (DATA-001) | citations après la resynchronisation |
| 4. Contenus | dates, DAP, santé, recours visa, liens morts, faux pourcentages | guide entretien (GRO-016), FAQ avis (GRO-020), sujets GRO-017, 018, 014, 019 ; budgets et loyers sans source (CNT-006, CNT-008) | Côte d'Ivoire, Sénégal, Cameroun : dates à revoir en janvier |
| 5. UX/UI | accueil, navigation, articles, outils, accessibilité | couvertures à refaire (licence santé, calendrier) | iPhone et Android réels |
| 6. Conversion | inscription après PDF prête (PR #31), boutons d'accueil mesurés | comparatif compte bloqué / AVI (PRD-002) | inscription de test par le fondateur (DATA-005) |
| 7. Performance, sécurité, confidentialité | accueil accéléré, route de test protégée, texte assistant | durée de conservation des questions, images OG statiques (PERF-002) | vitesse réelle de la nouvelle version en ligne |
| 8. Autorité | 20 cibles et 5 messages prêts | envoi des messages | premiers liens obtenus |

## 5. Décisions attendues du fondateur
1. **Témoignages** : Yassine B., Amira K. et Moussa D. sur l'accueil, et les quatre récits de l'article algérien, sont-ils réels et autorisés ? Sinon il faut les retirer : un faux avis est une pratique commerciale trompeuse.
2. **Mentors** : une trentaine de guides écrivent « Dalili te connecte avec des mentors » au présent, alors que l'app n'est pas publiée. Proposition : « Dans l'application, bientôt : … ».
3. **Conservation des questions** posées à l'assistant : aucune durée fixée. Proposition : 12 mois, puis suppression (écriture Supabase à autoriser).
4. Texte de confidentialité à relire.
5. Sous-titre de l'accueil « par des étudiants qui sont passés par là » : à confirmer.

## 6. Suivi : suppression du middleware (27/12/2026, branche `perf/suppression-middleware`)
- **Constat (Vercel, 30 jours au 27/12)** : transfert d'origine 8,98 Go sur 10 Go, CPU actif 3 h 04 sur 4 h (offre gratuite, limites glissantes sur 30 jours). Le middleware représente 2 h 29, soit 81 % du CPU.
- **Cause** : `middleware.ts` créait un client Supabase devant chaque page, sans jamais lire de session. Le site n'a pas de compte visiteur.
- **Changement** : `middleware.ts` et `utils/supabase/middleware.ts` supprimés. Aucune page, URL, redirection ou route d'API modifiée.
- **À mesurer après la mise en production** : CPU et transfert d'origine par jour (référence : environ 4 min 40 s et 280 Mo par jour en décembre). L'effet sur le transfert d'origine est probable, pas prouvé.
