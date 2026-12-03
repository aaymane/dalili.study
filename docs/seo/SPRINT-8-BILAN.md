# Bilan du Sprint 8 (02/12 → 03/12/2026)

Objectif : des données fiables (confidentialité, attribution, conversions), des outils en accès libre, des pages santé vérifiées, et une mesure conforme au consentement. Sans migration, sans dépense, sans toucher au modèle IA ni au seuil (0,55). Détail : `SEO-CHANGELOG.md`.

## Livré en production

| Thème | Ce qui a changé | PR |
|---|---|---|
| Confidentialité des journaux (DATA-002) | Plus aucun email ni corps de requête dans les journaux serveur | #20 |
| Attribution (DATA-003) | Première origine conservée, historique des outils dans `metadata`, verrou optimiste contre les inscriptions simultanées | #20, #21 |
| Instituts français du Maroc (CNT-013) | Adresses relevées sur if-maroc.org le 02/12 | #20 |
| Conversions fiables | `waitlist_signup` seulement pour un nouvel inscrit ; `partner_form_submit` seulement si la demande est enregistrée ; deux événements clés, le reste mesure l'usage | #21, #22 |
| CRO-003 / CRO-004 | Calendrier, simulateur et comparateur en accès libre ; PDF facultatif ; liste d'attente sur case cochée ; erreurs dans la page ; un formulaire commun | #21, #22 |
| Découverte des outils | Encart outil en fin d'article (selon le cluster) et sur les 6 pages pays ; `/comparer` limité aux 14 villes notées | #21, #22 |
| Santé (GRO-006/007) | Guides Ameli / carte Vitale, CSS et médecin traitant vérifiés sur ameli.fr et service-public ; fusion 301 de l'ancien guide sécurité sociale, toujours servi à l'app | #22, clôture |
| GEO (GRO-011) | Réponses autonomes, chiffrées, sourcées et datées sur 5 des 6 pages prioritaires (frais de scolarité gelée jusqu'au 06/01) | #22 |
| Consentement (CONS-001) | GA4 chargé seulement après « Accepter » et seulement en production ; « Gérer les cookies » ; politique de confidentialité réécrite | #22 |
| Assistant | Base resynchronisée (2 210 extraits) ; réponses santé contrôlées en production ; une contradiction sur la CSS corrigée | clôture |

## Vérifié (et comment)

- Production de chaque chantier : CI au vert, pages en ligne, images de partage 1200 × 630 depuis le cache, contrat de l'API de l'app respecté.
- Consentement en production (Chrome) : aucune requête Google avant le choix ni après un refus ; acceptation puis retrait fonctionnels.
- Fusion : redirection 308, page absente du sitemap, slug toujours servi par l'API (manifeste, parcours), 6 extraits supprimés et couverts.
- Assistant : 4 questions santé en production, sources exactes ; 1 erreur trouvée et corrigée (CSS sans médecin traitant).

## Indicateurs au 03/12/2026

- Liste d'attente : 76 inscrits, dont 14 sur les 30 derniers jours (agrégats, aucune ligne lue). Aucune inscription de test pour l'instant.
- Search Console : 91 pages indexées, 52 non indexées (rapport Pages du 02/12) ; 34 « explorées, non indexées », dont 30 utiles aux étudiants. Indexation demandée pour `/calendrier`, `/comparer`, Sorbonne, Lille et Grenoble ; quota quotidien atteint.
- GA4 : depuis CONS-001, seuls les visiteurs qui acceptent sont mesurés. Comparer des taux, pas des volumes, avec la période d'avant.

## Pas fait, ou à faire par le fondateur

| Point | Raison | Suite |
|---|---|---|
| DATA-005 (inscription de test contrôlée) | Écriture réelle en base : à faire par le fondateur | Procédure dans `ANALYTICS-TRACKING.md`, puis lecture des seules lignes de test |
| Marquer `partner_form_submit` comme événement clé | GA4 ne le permet qu'après une première réception | Au premier lead partenaire |
| Indexation (GRO-009c) | Quota d'environ 5 demandes par jour | Aix-Marseille, `/villes`, villes, articles mis à jour |
| Frais de scolarité (GEO) | Page en cours de mesure | Après le 06/01/2027 |
| `tool_results` | Proposition en attente, aucune migration | Décision du fondateur (lié au jalon M5 de l'app) |
| Prise de contact partenaires | Envoi manuel | 5 messages prêts (fichier privé) |

## Dettes et risques

- Affirmations sensibles sans source proche : nombreuses dans le guide CSS (`check-claims`). À traiter page par page, sans audit général.
- Comparabilité GA4 avant / après le 03/12 (consentement) : le bilan du 06/01 s'appuie sur la Search Console et Supabase.
- Emails du site : délivrabilité non réglée (SPF, DKIM, DMARC, désabonnement), voir le Sprint 9.

## Mesure du 06/01/2027

Comparer, sur les pages du Sprint 7 et le groupe témoin : clics, impressions, CTR et position (GSC), pages indexées (rapport Pages), inscriptions par source (Supabase, hors `metadata.test`), citations IA des 6 pages (protocole de `GEO-STRATEGY.md`). Retirer ensuite le gel de `ToolCTA` et traiter les pages gelées.
