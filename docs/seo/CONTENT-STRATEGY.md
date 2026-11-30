# Stratégie de contenu

## Principes éditoriaux
- Une page répond à une intention réelle observée (GSC, questions de l'assistant, SERP) — jamais pour augmenter le nombre de pages.
- Chaque montant, date ou règle est **vérifié sur la source officielle, daté et lié** (Campus France, France-Visas, service-public, ameli, CAF, CROUS). Les recommandations de l'audit fixent la structure, pas les chiffres.
- Ne pas modifier une page qui performe sans raison mesurée ; consigner l'état avant/après dans `SEO-CHANGELOG.md`.
- Ne pas changer d'URL existante ; toute fusion = 301 + mise à jour des liens internes.

## Architecture cible : 10 clusters + couche géographique
Compte bloqué & banque · Campus France & candidature · Visa & titre de séjour · TCF & langue · Bourses & financement · Logement & CAF · Santé & sécurité sociale · Médecine · Travail & stages · Pays (6 piliers + hub `/pays`). Villes et universités forment une couche transverse reliée aux piliers logement et budget. Source technique : `CLUSTER_MAP` dans `lib/blog.ts`.

## Gabarit d'un guide (articles prioritaires)
1. Réponse courte (40-60 mots, chiffre + source + date) — sous le H1.
2. Date « Mis à jour le … » visible.
3. Tableau de synthèse (HTML).
4. Étapes numérotées.
5. Spécificités par nationalité (liens vers piliers pays).
6. CTA contextuel vers l'assistant (« Pose ta question sur … », FR / AR / darija) après la réponse courte.
7. FAQ issue des requêtes réelles (GSC + assistant).
8. Sources officielles.

## Calendrier saisonnier (hypothèse fondée sur les calendriers officiels annuels — dates à vérifier)
| Période | Sujets |
|---|---|
| Déc.-janv. | Calendrier Campus France 2026-2027 par pays, lettre de motivation, bourse Sénégal 2026-2027, TCF 2027 |
| Févr.-mars | Piliers pays, budget total, CAF, DSE CROUS |
| Avr.-mai | Visa 2027, titre de séjour (ANEF), PASS/LAS, CVEC 2027-2028 |
| Juin-sept. | Compte bloqué, logement, arrivée (checklist), OFII, banque, carte Vitale |

## Langues
Assistant déjà multilingue (FR/AR/darija/EN). Requêtes arabes présentes dans GSC mais faibles en volume. **Pilote** de 3 piliers en arabe (`/ar/`, hreflang réciproques) seulement après le palier 2 000 clics ; pas de traduction massive. Darija : canal assistant et réseaux sociaux plutôt que pages indexées.

## Programmatic SEO — règles
Pas de pages générées en remplaçant quelques mots. Une page dynamique n'est **indexable** que si elle a : des données propres à l'entité (≥ 5 champs vérifiés et datés), une demande observée (GSC/assistant/Semrush), au moins 3 liens internes entrants, et un contenu qui diffère de ses voisines. Sinon `noindex`. Pilote : calendrier Campus France par pays (6 pages) avant toute extension (formations × villes, frais par université).
