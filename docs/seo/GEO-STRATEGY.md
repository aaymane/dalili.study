# Stratégie GEO — visibilité dans les moteurs génératifs

Objectif : que Dalili soit **trouvé, compris et cité** par Google (Aperçus IA, AI Mode), ChatGPT, Gemini, Perplexity, Claude, Copilot/Bing. Aucune technique ne garantit une citation.

## Ce que l'on mesure réellement
| Mesure | Valeur au 30/11/2026 | Fiabilité |
|---|---|---|
| Sessions IA (GA4, 90 j) | ≈ 96 (83 dans le canal + 13 en support `(not set)`) ; Gemini > ChatGPT > Perplexity > Claude | Bonne (référents déclarés) ; sous-estime (apps sans référent) |
| Citations Aperçu IA | 17/30 requêtes testées | Faible : test unique, Chrome connecté (personnalisé) |
| Requêtes conversationnelles dans GSC | « oui », « ça fait combien par mois ? », « en dinars tunisien », « نعم »… avec clics en pos. 1-6 | Indice fort de trafic AI Mode, non chiffrable séparément |
| Pages d'arrivée IA | bourses tunisiens (17), médecine (6), TCF Tunisie (6), carte vitale (5), compte bloqué (5) | Bonne |

## Leviers (par ordre de rapport effort / effet)
1. **Accès des robots** — conserver l'accès des robots de *recherche* (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, Claude-SearchBot). Décision à prendre pour les robots d'*entraînement* (GPTBot, Google-Extended, ClaudeBot) : les autoriser favorise la connaissance de la marque, les bloquer protège le contenu. Recommandation : autoriser (marque jeune, besoin de notoriété). `app/robots.ts`.
2. **Entité claire** (sprint 1) — un seul `Organization` avec `@id`, logo PNG, `sameAs` vers des profils **réels et actifs** uniquement ; pages référencées par `@id`.
3. **Réponses extractibles** — sous chaque H2 des 20 pages à trafic IA : un paragraphe autonome de 40-60 mots (chiffre + source officielle + date). Tableaux HTML datés plutôt qu'images. Composant MDX `KeyFacts` existant à réutiliser.
4. **Suites de conversation** — les requêtes AI Mode montrent des relances par pays et par devise (« en dinars », « et pour le Maroc ? ») : ajouter des équivalences en monnaie locale datées et des blocs « Si tu viens de… » dans les guides transverses.
5. **Auteurs et méthode** — auteurs nommés avec page dédiée (expérience réelle), page « Méthode de vérification » (sources officielles, date de contrôle), `dateModified` = vraie date éditoriale.
6. **Données propriétaires** — baromètre trimestriel `/stats` : questions les plus posées à l'assistant par pays (agrégées, sans contenu individuel), coûts réels. C'est le type de contenu que les IA et la presse citent.
7. **Mentions externes** — les groupes Facebook/Instagram sont sources de 13/30 Aperçus IA : présence utile et sourcée (sans spam), presse diaspora, associations étudiantes, annuaires d'outils.
8. **Fraîcheur** — basculer en 2026-2027 avant la montée des requêtes « 2026 2027 ».

## Protocole de mesure mensuel
- 30 requêtes fixes (liste de l'onglet 14 de l'Excel), **navigation privée**, localisation notée, même jour du mois.
- ChatGPT, Perplexity, Gemini, Copilot : compte dédié sans historique ; consigner « cité / mentionné / absent » et les sources concurrentes.
- GA4 : sessions par source IA + conversions associées (dès TRK-001).
