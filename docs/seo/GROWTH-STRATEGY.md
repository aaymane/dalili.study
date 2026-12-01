# Stratégie de croissance — product-led SEO, marchés, autorité

## Réalité du funnel (1/9 → 30/11/2026)
~5 200 sessions → 75 questions à l'assistant (site) → 44 inscriptions (dont 13 via le simulateur) → 1 lead partenaire. Le trafic existe ; **la transformation en usage est le goulot**, avant la quantité de trafic.

## Un seul écosystème (01/12/2026)
Le site est le **moteur d'acquisition** (SEO, GEO, outils, liste d'attente) ; l'application mobile, déjà construite (MVP complet dans le code, pré-lancement), est le **moteur d'accompagnement, de personnalisation et de fidélisation**. Une source de contenu (le site), un cerveau IA (le site), une base Supabase, deux vitrines : détail, dépendances et règles dans `ECOSYSTEM-WEB-APP.md`.
Conséquences pour la croissance :
- le goulot « transformation en usage » se traite **dans l'app** (parcours, rappels, mentor) ; le site ne recrée pas d'espace connecté ;
- la liste d'attente (76 inscrits au 01/12 : web 49, simulateur 21, calendrier 4, comparateur 2) est le pont vers le lancement de l'app ;
- chaque correction de contenu du site profite aux deux produits (pages, API de l'app, assistant) : la fiabilité des chiffres est un actif commun ;
- l'assistant sert déjà les deux canaux (145 questions site, 25 app) : son taux de refus est un indicateur commun.

## Product-led SEO : évaluation des fonctionnalités

| Fonctionnalité | Existe ? | Demande observée | Potentiel SEO/GEO | Conversion | Complexité | Verdict |
|---|---|---|---|---|---|---|
| Assistant IA (FR/AR/darija) | ✅ `/assistant`, widget | 75 questions / 3 mois ; ~40 % de repli | Moyen (page peu indexable) ; fort en citation de marque | Activation n°1 | M (qualité RAG) | **Priorité 1 : améliorer la qualité (repli) et l'exposer dans les articles** |
| Simulateur de budget | ✅ `/simulateur` | 13 inscriptions / 3 mois (meilleur outil) | Moyen (191 mots HTML) | Fort | S (contenu HTML + événements) | **Priorité 2 : texte explicatif, données par ville servies en HTML, mesure** |
| Calendrier Campus France | ✅ `/calendrier` (non indexé, 0 lead depuis juillet) | Requêtes « délai / date limite campus france » pos 9-10 | **Fort** (saisonnier, par pays) | Moyen | M | **Priorité 3 : pages calendrier par pays (pilote programmatique de 6 pages)** |
| Comparateur de villes | ✅ `/comparer` (non indexé, 0 lead depuis juin) | « meilleure ville étudiante étranger » : absent SERP | Moyen | Faible | S | Fusionner avec le hub `/villes` (tableau comparatif) |
| Checklist personnalisée | ✅ `/checklist` (PDF) | 65 sessions org., 11 % d'engagement | Faible | Moyen | S | CRO (bouton visible mobile) + mesure |
| Comparateur comptes bloqués / AVI | ❌ | « compte bloqué » 447 impr. pos 6,6 ; concurrents commerciaux présents | Fort (commercial + GEO) | Leads partenaires | M (données neutres à maintenir) | P2 — après vérification des offres réelles |
| Observatoire / baromètre | ⚠️ `/stats` (838 mots) | Requêtes statistiques (communauté sénégalaise 300+ impr.) | **Fort en GEO et backlinks** | Faible | M | P2 — dépend de TRK-001 et des agrégats assistant |
| Tableau de bord des démarches | ✅ dans l'app (parcours, rappels, coffre, mentors) | 3 profils (pré-lancement) | Nul (privé) | Rétention | — | **Ne pas reconstruire sur le site** ; y conduire par des liens stores marqués au lancement (ECO-004) |
| Simulateur de bourses / frais | ❌ | Requêtes bourses fortes (Sénégal, Tunisie) | Moyen | Moyen | M-L (règles par pays) | P3 |
| Assistant lettre de motivation | ❌ | Lettre de motivation : absent SERP, page non indexée | Moyen | Fort | M | P3 (après contenu exemples) |
| Moteur de formations / comparateur d'universités | ❌ (14 fiches) | Requêtes « université X frais étudiant étranger » | Fort à long terme | Moyen | L (données) | P3 — palier 10 k |

## Marchés
| Marché | Signal (GSC 3 mois) | Statut | Prochaine étape |
|---|---|---|---|
| France (diaspora déjà sur place) | 994 clics | Principal | Démarches d'arrivée, santé, CAF, titre de séjour |
| Tunisie | 775 clics | Fort | Pilier `/pays/…tunisie` à consolider (fusion) |
| Maroc | 288 clics | Sous-exploité vs taille du marché | Pilier Maroc (462 mots aujourd'hui), admito.ma comme concurrent outil |
| Sénégal | 232 clics, 44,9 k impr. (CTR 0,5 %) | Volume navigationnel | Sous-intentions Campus France Sénégal, bourses |
| Algérie | 173 clics | Moyen | Visa/Campus France Algérie, entretien |
| Cameroun, Côte d'Ivoire | GA4 : 74 et 46 utilisateurs, engagement élevé | Émergents | Enrichir les piliers avant d'investir |
| Liban | GA4 : 29 utilisateurs | Niche | Contenus déjà publiés ; mesurer |

## Autorité et liens (sans achat ni spam)
1. Associations d'étudiants internationaux et BDE (Maghreb, Afrique de l'Ouest) : checklist co-brandée, intervention, page ressources.
2. Services relations internationales des universités et Instituts français (centres TCF) : ressource neutre et sourcée.
3. Prestataires (banques, AVI, logement, assurance) via `/partenaires` : liens éditoriaux vers guides neutres, ou `rel="sponsored"`.
4. Presse diaspora et médias étudiants avec des **données** (baromètre).
5. Mentions sans lien : rechercher « Dalili » et demander le lien (modèle : euromedpath.com cite déjà le pilier médecine).
Profil Semrush artificiel (98 % AS 0-10) : pas de désaveu massif sans preuve d'achat ; vérifier les actions manuelles chaque mois.
Objectif 90 jours : +15 domaines référents pertinents visibles dans GSC.

## Monétisation (pistes, à valider)
Leads partenaires qualifiés (compte bloqué, logement, assurance), écoles partenaires (`partner_schools`, `school_leads` existent), mentorat (tables présentes, 0 réservation). Aucune ne doit dégrader la neutralité des guides : tout lien commercial est signalé.
