# Roadmap SEO / GEO / Growth — Dalili

Point de départ (GSC, 28 j au 28/11/2026) : **849 clics, 84 k impressions, CTR 1,0 %, position 7,9**. 91 pages indexées / 52 non indexées.
Référence produit (Supabase, 1/9–30/11) : 44 inscriptions, 75 questions assistant site.

## Sprints

Le site est le moteur d'acquisition (SEO, GEO) **et** la source de contenu, le cerveau IA et le serveur de l'application mobile (`ECOSYSTEM-WEB-APP.md`). Chaque sprint vérifie ses effets sur l'app (`ECOSYSTEM-WEB-APP.md` §6) ; aucun ne reconstruit une fonctionnalité de l'app.

| Sprint | Statut | Thème | Contenu (IDs `SEO-BACKLOG.md`) | Sortie mesurable |
|---|---|---|---|---|
| S1 | ✅ en production (PR #3) | Fondations fiables | SEO-001 à 004, TRK-001, PERF-001, QA-001 | 0 og:image en erreur ; événements clés ; `/pays` |
| S2 | ✅ en production (PR #5) | Conversion & CTR | CRO-001, SEO-005 (compte bloqué), LNK-001 | CTA assistant dans les articles ; CTR à J+28 |
| S3 | ✅ en production (PR #6) | Saison Campus France | CNT-001, correctif `/calendrier`, chiffres sourcés | calendrier 2027 vérifié et indexé |
| S4 | ✅ en production (PR #7, `cac1c55`) + base de l'assistant synchronisée le 01/12 | Qualité assistant, CI | QA-001 en CI, CNT-003, CNT-004, PRD-001 (diagnostic, synchronisation sécurisée) | CI verte ; base de l'assistant synchronisée (autorisation) |
| S5 | ✅ en production (PR #9, `7c188bc`) + base de l'assistant synchronisée le 01/12 ; suivi `seo/sprint-5-suivi` | Fiabilité de l'écosystème + GEO | PRD-001b (benchmark du seuil, 3 variantes), **ECO-002** (dates officielles Campus France dans le parcours de l'app), **ECO-001** (test de contrat de l'API de contenu en CI), PRD-005, PRD-006, GEO-001b (Points clés, 6 pages + vérification des 14 existants), CNT-005, CNT-002b (16/12) | seuil décidé sur mesure ; aucune échéance du parcours après la date officielle ; contrat protégé par la CI |
| S6 | ✅ en production (PR #15, #16 ; base de l'assistant synchronisée le 02/12) | Fiabilité éditoriale, benchmark complet, architecture | PRD-001c (génération), CNT-006 (sources datées), CNT-007, SEO-006 (fusions + 301, avec la check-list app), PRD-004 (lexique, recherche hybride par le circuit de migration de l'app), préparation des liens profonds (`APP-LAUNCH-STRATEGY.md`) | 0 lien vers 3xx ; aucun slug du parcours cassé |
| S7 | validé et livré sur `seo/sprint-7-croissance` (02/12) | Croissance : fenêtre Campus France, CTR, cannibalisation CVEC, maillage | GRO-001 à GRO-005, GRO-010 (`SEO-BACKLOG.md`, section sprint 7) | clics des pages traitées à J+28 (06/01/2027) |
| S8 | — | Santé, indexation, GEO, liste d'attente | GRO-006 à GRO-009, GRO-011, GRO-012, PRD-002, CNT-006, PRD-007, DATA-002, DATA-003, CNT-013 (CRO-003 sur validation) | pages indexées ; citations dans les Aperçus IA |
| S9+ | — | Passage site → app, autorité | ECO-003 (continuité M5 côté site), ECO-004 (mesure de bout en bout au lancement), AUTH-001, DATA-001, INTL-001 | installations depuis le site ; inscrits retrouvés dans l'app |

Règle : une page qui génère déjà du trafic n'est modifiée qu'avec une raison mesurée, une capture de son état (title, meta, H1, position) dans `SEO-CHANGELOG.md` et une date de relecture à J+28.

## Paliers de croissance — conditions nécessaires (pas des prévisions)

Méthode : clics mensuels = impressions × CTR. Les impressions actuelles contiennent ≈ 20 % de requêtes navigationnelles « campus france + pays » à CTR < 0,3 % ; le CTR hors navigationnel est ≈ 1,35 %.

| Palier (clics/mois) | Hypothèse CTR | Impressions nécessaires | × actuel | Conditions principales |
|---|---|---|---|---|
| 2 000 | 1,3-1,6 % | 125-155 k | ×1,5-1,8 | Indexer ~20 des 34 pages « explorées non indexées » (maillage + hub) ; snippets corrigés sur les 10 pages les plus vues ; fraîcheur 2026-2027 avant la saison Campus France (janv.-mars) ; passer en page 1 « carte vitale étudiant étranger » (pos 15-18) et « ameli étudiant étranger » (Semrush : 5,4 k recherches/mois, pos 12). Atteignable sans nouvelle autorité forte. |
| 5 000 | ~1,5 % | ~330 k | ×4 | 150-200 pages indexées réellement utiles ; 6 piliers pays solides + clusters CAF, logement, titre de séjour, budget, lettre de motivation (absents des SERP testées) ; +30 domaines référents pertinents (GSC) ; outils indexables (calendrier par pays, comparateur compte bloqué) ; 1er marché supplémentaire (Cameroun / Côte d'Ivoire). |
| 10 000 | ~1,8 % | ~550 k | ×6,5 | Positions top 3 sur des têtes de requêtes à forte demande (CVEC, visa étudiant, logement CROUS, frais de scolarité) → autorité nettement supérieure (dizaines de médias / universités / associations) ; données propriétaires citées (baromètre) ; pilote arabe validé ; contenu par formation/université (programmatique piloté). |
| 20 000 | ~2 % | ~1 M | ×12 | Marque connue (requêtes « dalili » ≫ 107 clics / 16 mois) ; base de formations/universités exhaustive ; version arabe complète ; partenariats institutionnels ; présence régulière dans les réponses IA. Niveau des acteurs média (L'Étudiant, Studyrama) sur la niche « étudiants étrangers ». |

Ressources indicatives : paliers 1-2 = fondateurs + Claude Code (≈ 1 jour/semaine de contenu vérifié). Palier 3 = rédaction régulière avec relecture experte + relations presse. Palier 4 = équipe éditoriale et données dédiée.

## Revue
- À chaque sprint : effets sur l'application (`ECOSYSTEM-WEB-APP.md` §6) et taux de refus de l'assistant par canal (site / app).
- Hebdomadaire : onglet 19 de l'Excel (clics, impressions, CTR, position GSC 7 j ; sessions organiques et IA ; événements clés).
- Mensuelle : benchmark IA (30 requêtes, navigation privée), pages indexées, domaines référents, mise à jour de ce document.
