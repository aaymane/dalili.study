# Mapping mots-clés → URL cible (une intention = une URL)

Source : audit du 30/11/2026 (onglets 3, 5, 10 ; données GSC 3 mois). Les mots-clés « recommandés » sont des hypothèses éditoriales : à valider par les requêtes réelles de GSC avant réécriture.
Règle : avant de créer une page, vérifier ici qu'aucune URL ne porte déjà l'intention. Toute nouvelle page ou fusion met à jour ce fichier.

## Arbitrages de cannibalisation (mesurée)

| Intention | URL cible unique | URL qui cède l'intention | Action |
|---|---|---|---|
| compte bloqué (toutes nationalités, montant, AVI) | `/blog/compte-bloque-visa-etudiant-france-guide` | `/blog/etudier-en-france-depuis-tunisie` (pos 6,7-9 sur « compte bloqué … tunisie ») | La page Tunisie garde un paragraphe + lien vers le guide |
| coût / prix des études de médecine | `/blog/cout-etudes-medecine-france-etudiant-etranger` | `/blog/medecine-france-etudiant-etranger-guide-complet` | Le pilier résume le coût et renvoie vers la page coût |
| médecine (accès, PASS/LAS, faisabilité) | `/blog/medecine-france-etudiant-etranger-guide-complet` | `/blog/faculte-medecine-france-etudiant-etranger-admission` (non indexée) | Fusion + 301 (sprint 5) |
| faculté de médecine privée (prix) | `/blog/faculte-medecine-privee-france-prix` | — | Conserver |
| CVEC (montant, paiement, exonération) | `/blog/cvec-2026-2027-montant-paiement-exoneration` | `/blog/frais-scolarite-universite-france-etudiant-etranger-2026` | Réduire la section CVEC des frais de scolarité à un résumé + lien |
| CMU / Complémentaire santé solidaire | `/blog/securite-sociale-complementaire-sante-solidaire-etudiant-etranger` | `/blog/carte-vitale-etudiant-etranger-guide` | Lien explicite carte vitale → CSS |
| carte Vitale / ameli étudiant étranger | `/blog/carte-vitale-etudiant-etranger-guide` | `/blog/securite-sociale-etudiante-france-inscription` (non indexée) | ✅ Fusion + 301 faites le 03/12/2026 (slug conservé par l’API de l’app) |
| étudier en France depuis {pays} | `/pays/etudier-en-france-depuis-{pays}` | `/blog/etudier-en-france-depuis-{tunisie,cameroun,cote-ivoire}` | Fusion progressive vers `/pays/*` + 301, après enrichissement des piliers (ne pas perdre les 63 + 38 clics/3 mois des articles) |
| campus france {pays} (navigationnel) | guides pays respectifs | — | Normal : 1 page par pays. Viser les sous-intentions (contact, frais, délais) |
| calendrier TCF Maroc | `/blog/calendrier-tcf-maroc-2026-dates-sessions` | `/blog/tcf-maroc-2026-guide-complet` | Fusion + 301 |
| entretien Campus France (questions, préparation, après l'entretien) — **proposé, en attente de validation** (GRO-016) | `/blog/entretien-campus-france` (à créer) | `/blog/campusfrance-algerie-guide-entretien-2026` (pos. 9,3 sur « question entretien campus france 2026 ») et les sections « questions types » des guides pays | Les guides pays gardent « entretien campus france {pays} » (lieux, délais, pièces, frais) et 3-5 questions propres au pays + lien vers le pilier ; les 15 questions du guide Algérie sont fusionnées dans le pilier sans perte ; la lettre de motivation reste sur sa page (lien réciproque) |
| TCF Algérie (GRO-017), Campus France Cameroun 2027 (GRO-018), TCF DAP prix par pays (GRO-014), changement de statut étudiant → salarié (GRO-019) | à décider après recherche | Cameroun : `/blog/etudier-en-france-depuis-cameroun` et `/pays/etudier-en-france-depuis-cameroun` ; TCF DAP : guides TCF Maroc, Tunisie, Sénégal | Aucune URL créée avant l'analyse de cannibalisation |

## Pages à plus d'impressions (top 30)

| URL | Intention | Mot-clé principal | Secondaires | Clics 3m | Impr. 3m | Pos. | Décision |
|---|---|---|---|---|---|---|---|
| `/blog/campusfrance-senegal-guide-inscription-dakar` | Informationnelle | Campus France Sénégal inscription 2026 | campus france sénégal 2026 ; contact campus france sénégal ; frais campus france sénégal ; | 67 | 36734 | 8.3 | Optimiser |
| `/blog/compte-bloque-visa-etudiant-france-guide` | Informationnelle | compte bloqué étudiant France | compte bloqué France Tunisie ; montant compte bloqué 2026 ; attestation de blocage bancair | 475 | 20415 | 4.2 | Optimiser |
| `/blog/medecine-france-etudiant-etranger-guide-complet` | Informationnelle | étudier médecine en France pour les étrangers | études de médecine en France ; faculté de médecine en France pour étranger ; PASS LAS étra | 218 | 20243 | 7.0 | Restructurer |
| `/blog/campusfrance-maroc-guide-complet` | Informationnelle | Campus France Maroc 2026 | frais campus france maroc ; campus france maroc inscription ; paiement campus france maroc | 22 | 12749 | 8.7 | Optimiser |
| `/blog/bourses-etudiants-senegalais-france-2026` | Informationnelle | bourse étrangère Sénégal 2026 | bourse étrangère sénégal 2026 2027 ; montant bourse étrangère sénégal ; demande de bourse  | 328 | 9912 | 5.5 | Optimiser |
| `/blog/tcf-tunisie-centres-dates-2026` | Commerciale / comparaison | TCF Tunisie prix 2026 | tcf canada tunisie prix ; calendrier tcf tunisie 2026 ; tcf dap tunisie ; centres tcf tuni | 169 | 9152 | 6.8 | Optimiser |
| `/blog/campusfrance-algerie-guide-entretien-2026` | Informationnelle | Campus France Algérie 2026 | inscription campus france algérie 2026 ; entretien campus france algérie ; démarches campu | 52 | 9115 | 8.2 | Optimiser |
| `/blog/carte-vitale-etudiant-etranger-guide` | Informationnelle | carte vitale étudiant étranger | ameli étudiant étranger ; attestation carte vitale étudiant ; première demande carte vital | 65 | 8359 | 8.2 | Enrichir |
| `/blog/campusfrance-tunisie-guide-complet-2026` | Informationnelle | Campus France Tunisie 2026 | campus france tunisie inscription 2026 ; campus france tunis ; frais campus france tunisie | 25 | 8188 | 8.5 | Optimiser |
| `/blog/frais-scolarite-universite-france-etudiant-etranger-2026` | Commerciale / comparaison | frais de scolarité université France étudiant étranger 2026 | frais d'inscription université étrangers 2026 ; universités exonérées ; droits différencié | 21 | 6902 | 7.8 | Repositionner sur une autre intention |
| `/blog/cout-etudes-medecine-france-etudiant-etranger` | Commerciale / comparaison | coût des études de médecine en France pour les étrangers | prix études médecine ; frais de scolarité médecine ; école de médecine prix | 83 | 6442 | 7.8 | Optimiser |
| `/blog/faculte-medecine-privee-france-prix` | Commerciale / comparaison | faculté de médecine privée France prix | université catholique de Lille médecine prix ; école privée de médecine en France ; fac pr | 146 | 6174 | 6.6 | Optimiser |
| `/blog/securite-sociale-complementaire-sante-solidaire-etudiant-etranger` | Informationnelle | complémentaire santé solidaire étudiant étranger | CSS étudiant ; CMU étudiant étranger ; complémentaire santé étudiant étranger | 84 | 5465 | 8.8 | Optimiser |
| `/blog/etudier-en-france-depuis-cameroun` | Informationnelle | étudier en France depuis le Cameroun | études en France Cameroun ; Campus France Cameroun | 38 | 5165 | 6.3 | Fusionner |
| `/blog/etudier-en-france-depuis-tunisie` | Informationnelle | étudier en France depuis la Tunisie | études en France Tunisie | 63 | 4696 | 7.3 | Fusionner |
| `/blog/calendrier-tcf-maroc-2026-dates-sessions` | Informationnelle | calendrier TCF Maroc 2026 | tcf maroc date 2026 ; calendrier tcf marrakech/casablanca/oujda 2026 ; prix tcf maroc | 91 | 4676 | 7.0 | Optimiser |
| `/blog/tcf-senegal-dakar-guide-2026` | Informationnelle | TCF Dakar 2026 | tcf canada sénégal prix ; tcf sénégal ; tcf canada dakar | 95 | 4123 | 6.8 | Optimiser |
| `/blog/visa-etudiant-france-senegal-2026` | Informationnelle | visa etudiant france senegal | nan | 31 | 4071 | 6.4 | Optimiser |
| `/blog/visa-etudiant-france-tout-savoir-avant-partir` | Informationnelle | visa étudiant France | durée visa étudiant France ; délai visa étudiant ; visa étudiant Campus France | 11 | 4045 | 8.3 | Restructurer |
| `/blog/bourses-etudes-france-etudiants-tunisiens` | Informationnelle | bourse étudiant tunisien étranger 2026 | bourse d'étude à l'étranger tunisie 2026 ; montant bourse étudiant tunisie 2026 | 125 | 3904 | 5.9 | Optimiser |
| `/blog/alternance-etudiant-etranger-france` | Informationnelle | alternance étudiant étranger France | alternance étudiant étranger première année ; embauche alternant étranger ; titre de séjou | 33 | 3755 | 10.4 | Enrichir |
| `/blog/ofii-validation-visa-etudiant-france-guide` | Informationnelle | validation visa étudiant | prix validation visa long séjour étudiant ; validation visa étudiant étranger ; ANEF valid | 30 | 3590 | 7.8 | Optimiser |
| `/blog/contester-refus-visa-campus-france` | Informationnelle | recours refus visa étudiant | recours campus france ; motifs refus campus france ; différence refus visa campus france | 43 | 3473 | 7.6 | Optimiser |
| `/blog/stage-france-etudiant-etranger-convention` | Informationnelle | stage france etudiant etranger convention | nan | 43 | 3231 | 8.3 | Optimiser |
| `/blog/ecole-privee-france-reconnue-etat-comment-verifier` | Informationnelle | école privée reconnue par l'État | comment vérifier qu'une école privée est reconnue ; RNCP ; grade de master | 28 | 3069 | 6.6 | Optimiser |
| `/blog/comment-ouvrir-compte-bancaire-france-sans-adresse-fixe` | Informationnelle | compte bancaire étudiant étranger sans justificatif de domicile | ouvrir un compte sans justificatif de domicile ; compte sans domicile fixe | 29 | 3015 | 12.2 | Repositionner sur une autre intention |
| `/blog/visa-etudiant-france-algerie-2026` | Informationnelle | visa etudiant france algerie | nan | 25 | 2939 | 7.5 | Optimiser |
| `/blog/communaute-senegalaise-france-villes` | Informationnelle | nombre de Sénégalais en France | diaspora sénégalaise en France ; communauté sénégalaise France villes | 43 | 2876 | 5.3 | Enrichir |
| `/blog/logement-crous-etudiant-etranger-demande` | Informationnelle | logement CROUS étudiant étranger | crous logement étudiant étranger 2026 ; DSE ; trouverunlogement | 37 | 2786 | 7.0 | Optimiser |
| `/blog/etudier-medecine-france-depuis-maroc` | Informationnelle | etudier medecine france depuis maroc | nan | 27 | 2676 | 6.7 | Optimiser |
| `/mentorat` | Informationnelle | mentorat étudiant étranger France | parler à un étudiant en France ; parrainage étudiant international (hypothèses à valider dans GSC) | – | – | – | Nouvelle page (29/12/2026) |
