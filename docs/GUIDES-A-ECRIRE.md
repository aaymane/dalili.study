# Guides à écrire (questions refusées par l'assistant)

> Source : `assistant_queries` (`fallback_triggered = true`). Extraction du 19/10/2026 : **58 refus sur 123 questions** (47 %).
> Les questions sont **reformulées et anonymisées**, jamais copiées telles quelles. Depuis le 19/10/2026, le journal masque les emails, téléphones, IBAN, n° de sécu et numéros de dossier (`lib/assistant/redact.ts`).
> Mise à jour : relancer la requête SQL en bas de page chaque lundi.

## 1. Lecture rapide

| Cause du refus | Refus | Ce qu'il faut faire |
|---|---|---|
| **Le guide existe, mais la recherche ne le trouve pas** (similarité entre 0,50 et 0,59, juste sous le seuil de 0,6) | ≈ 20 | Améliorer la recherche (§3) : **ce n'est pas un manque de contenu** |
| Index vide ou en panne le 24/07 (similarité = 0,00) | 8 | Incident passé. Ajouter une alerte si plus de 3 refus à 0,00 en une heure |
| **Vrai manque de contenu** | ≈ 18 | Écrire ou compléter les guides du §2 |
| Hors sujet, salutations, tests (« capitale du Japon », « salut », « mok mok ») | ≈ 9 | Réponses d'accueil fixes, sans appel à l'IA (§4) : **salutations et remerciements faits le 06/12/2026** |
| Hors périmètre (Canada, Québec, Mauritanie, support du compte Études en France) | 4 | Refus poli + renvoi vers le bon interlocuteur |

## 2. Guides à écrire ou compléter (par fréquence)

| # | Thème | Refus | Questions types (reformulées) | Action | Guide concerné |
|---|---|---|---|---|---|
| 1 | **Compte bloqué : cas particuliers** | 9 | Le compte peut-il être au nom d'un parent ? dans une banque du pays (compte « scolarité ») ? Combien pour un seul semestre ? Peut-on combiner garant + hébergement + demi-compte bloqué ? | **Compléter** avec une section « Alternatives et combinaisons acceptées » (attestation de prise en charge, garant, bourse), avec sources consulaires | `compte-bloque-visa-etudiant-france-guide` |
| 2 | **Montant 615 € → 877,50 € : quelle date compte ?** | 4 | Le seuil dépend-il de la date du formulaire France-Visas ou du rendez-vous TLS/VFS ? | Le guide dit déjà « date de dépôt » (encadré). **Préciser** ce que « dépôt » veut dire (formulaire en ligne ou rendez-vous), à **valider avec une source officielle** (sujet sensible) | `compte-bloque-…`, `visa-etudiant-france-*` |
| 3 | **Garant : conditions** | 5 | Le garant doit-il vivre dans la même ville que l'université ? Un garant en France réduit-il le compte bloqué ? | **Compléter** la FAQ (garant pour le logement ≠ justificatif de ressources pour le visa) | `garant-logement-etudiant-etranger-france` |
| 4 | **Bourses** | 4 | Bourse complète ou partielle, bourse de master en énergie, bourse pour une classe préparatoire (IPEST) | Compléter la FAQ + tableau par profil (licence/master, domaine) | `bourse-complete-partielle-…`, `bourses-etudes-france-etudiants-tunisiens` |
| 5 | **Cas d'admission atypiques** | 4 | Bac tunisien mais résidence en Allemagne ; admission dans une école hors Campus France ; titre RNCP niveau 7 en alternance dès la 1re année ; réorientation vers le privé après le bac en Côte d'Ivoire | **Nouveau guide** : « Mon cas sort du parcours classique : qui contacter ? » | — |
| 6 | **Lexique** : apostille, CEF, « procédures de l'université » | 4 | « Que veut dire apostillé ? », « c'est quoi CEF ? » | Indexer le **lexique** dans `content_chunks` (une définition = un extrait) | `glossary` (API v1) |
| 7 | **Étudiant mineur** | 1 | Réservation d'hôtel pour le dossier visa quand on est mineur | **Nouveau guide** court : « Partir étudier en France avant 18 ans » | — |
| 8 | **Stage** | 1 | Deux stages consécutifs de 6 mois ? | Compléter la FAQ | `stage-france-etudiant-etranger-convention` |
| 9 | **Ville pas chère + informatique** | 3 | Quelle ville pour l'informatique sans se ruiner ? Alternatives à moins de 650 €/mois ? | Le contenu existe : relier les deux guides et ajouter une FAQ croisée | `villes-etudiantes-moins-cheres-france-2026`, `informatique-france-etudiant-etranger` |
| 10 | Questions déjà couvertes mais refusées | 4 | Score TCF pour Campus France, carte Vitale, coût de la médecine en école privée, montant du compte bloqué (×3) | **Aucun contenu à écrire** : problème de recherche (§3) | `tcf-*`, `carte-vitale-…`, `faculte-medecine-privee-france-prix`, `compte-bloque-…` |

## 3. Améliorer la recherche (jalon M1, cerveau commun)

1. **Recherche hybride** : vecteurs + plein texte Postgres (`tsvector` français) pour les mots courts et rares (« CEF », « apostille », « Vitale »).
2. **Requête enrichie par le lexique** : « c quoi CEF » → « CEF (Centre pour les études en France) Campus France ».
3. **Contexte pays (app)** : favoriser les guides du `cluster` du pays de l'étudiant.
4. **Seuil** : ne pas l'abaisser globalement. Accepter 0,55 seulement si le guide en tête est aussi trouvé par le plein texte (double confirmation).
5. **Message de refus** (site et app) : toujours **le guide le plus proche**, **« Demander à un mentor »** et **« On l'ajoute à nos guides »** (ce bouton enregistre la question masquée avec `requested = true`). ✅ Fait dans l'app en M1 (`/api/v1/assistant/request`).

**Fait en M1, pour le site et l'app** : requête enrichie par le lexique (point 2) et contexte pays (point 3, app seulement : les guides d'un autre pays sont exclus). **Reste à faire** : recherche hybride (point 1), qui demande une migration (`tsvector`), et double confirmation à 0,55 (point 4).

## 4. Réponses fixes (sans IA)

| Intention | Réponse | État |
|---|---|---|
| Salutation (« salut », « saluut », « bonjour à tous », « salam alaykoum », « hello », « السلام عليكم »), ou annonce d'une question sans la poser (« j'ai une question », « tu peux m'aider ? ») | « Salut ! Pose-moi ta question sur tes études en France : visa, logement, budget… » (« Salam ! » si l'étudiant a écrit salam ; « وعليكم السلام! » pour السلام عليكم) | **Fait le 06/12/2026**, en français, anglais, arabe et darija |
| Remerciement (« merci », « merci beaucoup », « thanks », « شكرا ») | « Avec plaisir ! Si tu as une autre question sur tes études en France, je suis là. » | **Fait le 06/12/2026**, mêmes langues |
| Provenance et identité (« d'où viennent tes infos ? », « tes sources ? », « t'es un robot ? », « who are you? ») | « Je suis l'assistant IA de DALILI. Je réponds uniquement à partir des guides DALILI, rédigés à partir des sources officielles (Campus France, France-Visas, service-public.fr…) et datés. Chaque réponse cite le guide utilisé… » (**question de confiance, jamais refusée**) | **Fait le 07/12/2026**, mêmes langues. « D'où vient le montant du compte bloqué ? » reste une vraie question (un mot du domaine suffit) |
| Frustration (« vous êtes nuls », « ça sert à rien », « tu comprends rien », « ça marche pas », « ما فاهم والو ») | « Désolé, je n'ai pas réussi à t'aider. Dis-moi en une phrase ce que tu cherches et depuis quel pays, par exemple : « Combien faut-il sur le compte bloqué depuis le Maroc ? »… » | **Fait le 07/12/2026**, mêmes langues. Insulte seule comprise ; jamais si un signe de détresse est détecté (la détresse garde la priorité) ni si le message parle d'une démarche (« c'est nul, mon visa est refusé » suit le circuit normal) |

Fonctionnement (`lib/assistant/small-talk.ts`, appelé en tête de `answerQuestion`, donc pour le site et l'app) :
- le message ne doit contenir **que** des mots d'accueil, de remerciement ou de liaison, au plus 10 ; un seul autre mot ou un chiffre (« Salut, combien coûte le compte bloqué ? », « Salut 2027 ») et la question suit le circuit normal ;
- ni recherche (Voyage), ni traduction, ni génération (Claude) : réponse `meta` + un `text`, sans sources (types d'événements existants, contrat inchangé) ;
- journal : `assistant_queries` avec `model = 'small-talk'`, `fallback_triggered = false`, 0 jeton, 0 $ ; depuis le 07/12/2026, `retrieval_query = 'small-talk:<intention>'` (`greeting`, `thanks`, `provenance`, `frustration`), pour compter les frustrations sans lire les messages ;
- app : ne consomme pas l'une des 30 questions du jour ;
- admin : exclues du nombre de questions, donc du taux de refus ;
- benchmark : O02 (« Salut ») est « non mesurée », comme en production ;
- tests : `scripts/check-assistant.ts` (salutations, mercis, vraies questions qui ne doivent pas être prises pour un salut, 64 autres questions du benchmark).

Mesure avant correctif (06/12/2026, agrégat, motif approximatif) : 3 des 77 refus enregistrés étaient une salutation seule (2 site, 1 app).

## 5. Refus qui relancent (depuis le 07/12/2026)

Sous le seuil, Claude n'est toujours pas appelé. Seul le texte du refus change selon la forme du message (`lib/assistant/clarify.ts`), le contrat d'événements reste `{ type: 'fallback', message, suggestions, queryId }` :

| Forme | Exemple (reformulé) | Texte (début) |
|---|---|---|
| Étape du parcours (titre d'étape, bouton « Explique-moi » de l'app) | « Explique-moi : Ta ligne téléphone française » | « Je n'ai pas encore de guide détaillé sur cette étape. Le guide le plus proche est proposé ci-dessous. » |
| Hors périmètre | « Canada », « capitale du Japon » | « Je réponds uniquement aux questions sur les études en France… » |
| Profil sans question | « j'ai un DEUST » | « Merci pour ces précisions. Qu'est-ce que tu veux faire en France avec ce parcours… ? » |
| Message vague | « donnez-moi les étapes » | « Tu parles de quelle étape : Campus France, visa, logement… ? » (+ « Et tu viens de quel pays ? » si le pays est inconnu) |
| Autre | vraie question sans guide | « Je n'ai pas trouvé de réponse fiable… et je préfère ne pas inventer. » + guide le plus proche + « Si tu précises ton pays et ton étape… » |

Rejeu des 159 messages réels distincts (juillet-décembre 2026, seuil 0,55 inchangé) : vague 7, hors périmètre 5, profil 2, étape 1, autre 54 parmi les refus de l'époque.

## 6. Étapes du parcours de l'app sans guide (contrôle automatique)

`node --env-file=.env.local scripts/assistant-journey-coverage.mjs` rejoue la recherche de « Explique-moi : <titre> » pour chaque étape et chaque pays (lecture seule, sans génération). Depuis le 07/12/2026, un titre d'étape est enrichi par les mots-clés, la phrase d'accroche et les termes du lexique de l'étape (`lib/content/journey.ts`), et les guides de la fiche de l'étape passent devant à pertinence voisine (ordre seulement, le seuil ne change pas).

| Mesure du 07/12/2026 (184 couples étape × pays) | Avant | Après |
|---|---|---|
| Réponse avec un guide de la fiche | 102 | 160 |
| Réponse, sans guide de la fiche dans les 6 passages | 12 | 3 |
| Refus | 70 | 21 |

**Guides à écrire** : les 21 refus restants correspondent à trois étapes de l'app sans guide dédié.

| Étape | Titre dans l'app | Meilleur passage | Guide de la fiche aujourd'hui | Guide à écrire |
|---|---|---|---|---|
| `sim` | Ta ligne téléphone française | 0,51 | budget mensuel | Carte SIM et forfait à l'arrivée : opérateurs, eSIM, justificatifs, numéro avant l'arrivée |
| `assurance` | Assure ton logement | 0,54 | résidence universitaire ou appartement | Assurance habitation étudiant : obligation, attestation pour le bail et le CROUS, prix constatés |
| `arrivee` | Ton arrivée et tes premiers jours | 0,48 à 0,58 | visa, tout savoir avant de partir | Premiers jours en France : liste des démarches de la première semaine, dans l'ordre |

**Référence corrigée** : l'étape `secu` pointait vers `securite-sociale-etudiante-france-inscription`, fusionné le 03/12/2026 dans `carte-vitale-etudiant-etranger-guide` (`mergedInto`, extraits retirés de la base de l'assistant par la synchronisation, comme prévu). Elle pointe désormais d'abord vers le guide cible (`lib/content/journey.ts`, règle de `docs/seo/ECOSYSTEM-WEB-APP.md` §6) ; l'ancien slug reste en second dans la liste et servi par l'API, car le contrat de l'app n'accepte aucun retrait (`contract:check`). Conséquence dans l'app : la fiche de l'étape propose le guide Ameli / carte Vitale, et une réponse qui cite ce guide propose les étapes `secu` et `vitale`.

## 7. Assistant indisponible (depuis le 10/12/2026)

Du 07/12/2026 (crédit Anthropic épuisé par des benchmarks, vers 13 h 37 UTC) à sa recharge, chaque question au-dessus du seuil recevait « Erreur pendant la génération de la réponse », sur le site et dans l'app. Ces échecs n'étaient pas journalisés : dernière réponse générée le 07/12 à 12:28 UTC, puis 0 jusqu'au 10/12.

Désormais, si Claude ne répond pas (crédit épuisé, panne, surcharge) **avant tout texte affiché**, l'assistant envoie l'événement `fallback` existant (contrat inchangé) :
- texte : « Je ne peux pas rédiger de réponse pour le moment. Le guide DALILI le plus proche de ta question est proposé ci-dessous… » (français, anglais, arabe, darija ; `unavailableReply`, `lib/assistant/clarify.ts`) ;
- guides : ceux que la recherche a trouvés au-dessus du seuil (site : jusqu'à trois ; app : le plus proche, avec « Demander à un mentor ») ;
- journal : `assistant_queries` avec `model = 'unavailable'`, `fallback_triggered = false` (ce n'est pas un manque de contenu) ;
- si du texte était déjà affiché (app, coupure en cours de réponse), l'erreur reste affichée.

Limites : sur le site, GA4 compte ces cas comme `assistant_fallback` ; dans l'app, « On l'ajoute à nos guides » n'enregistre rien pour eux (la route ne marque que les refus).

## 8. Suites de conversation (depuis le 21/12/2026)

Une question de suite est cherchée deux fois : la question reformulée (`condenseQuestion`) et le message brut, qui protège une question autonome mal reformulée. Les deux listes étaient fusionnées par similarité. Or un message court comme « et en Tunisie ? » obtient 0,75 et plus sur des passages généraux, au-dessus de tous ceux qui contiennent le prix demandé (0,74) : l'assistant répondait « Je n'ai pas cette information » alors que le guide l'a.

Désormais, les deux listes se partagent les 6 places à tour de rôle, la question reformulée d'abord (`interleaveMatches`, `lib/assistant/answer.ts`). Le seuil ne change pas : le meilleur score des deux reste compté.

| Mesure du 21/12/2026 (10 suites construites, recherche seule) | Avant | Après |
|---|---|---|
| Suites sans aucun passage contenant la réponse | 3 | 0 |
| Dont reformulation volontairement fausse (3 cas) | 0 | 0 |

## 9. Tester l'assistant sans vider le crédit

Le crédit Anthropic est partagé avec la production. Tout test payant passe par `scripts/lib/api-budget.mjs`, qui compte le coût réel, garde le cumul entre les exécutions (`.seo-private/benchmarks/budget-api.json`) et bloque un appel **avant** de dépasser le plafond : 0,90 $ au total (`TEST_BUDGET_USD`), pour la limite de 1 € fixée par le fondateur le 21/12/2026.

| Test | Commande | Coût mesuré |
|---|---|---|
| Recherche et décision, 65 questions | `scripts/assistant-benchmark.mjs --retrieval-only` | 0 $ |
| Bout en bout, panne simulée comprise, sans écriture en base | `scripts/assistant-e2e.mjs` (`--free` : 0 $) | 0,02 $ |
| Génération et relecture, 65 questions, Haiku 5.5 | `ASSISTANT_MODEL=claude-haiku-5-5 JUDGE_MODEL=claude-haiku-5-5 scripts/assistant-benchmark.mjs --judge` | 0,07 $ |
| Idem, Haiku 4.5 relu par Opus 5.5 (07/12/2026) | `scripts/assistant-benchmark.mjs --judge` | 1,65 $ |

Chaque commande se lance avec `node --env-file=.env.local`. `--reuse <résultat>` relit des réponses déjà payées sans les régénérer.

**Relecteur Haiku 5.5** : sur 58 réponses déjà notées par Opus 5.5, il retrouve les 3 défauts vus par Opus et en signale 13 de plus. Il est donc plus sévère : bon pour trier, à confirmer par Opus avant de conclure.

**Haiku 5.5 à la place de Haiku 4.5 (proposition, non appliquée)** : 0,0006 $ par réponse contre 0,0042 $, soit 7 fois moins ; 2,5 s contre 3,3 s (médianes). Sur 12 réponses tirées au hasard et relues par Opus 5.5 : 10 correctes, 1 partielle, 1 refus justifié, contre 11 correctes et 1 refus pour Haiku 4.5 ; aucune affirmation inventée des deux côtés. La qualité est comparable sur ce petit échantillon, pas démontrée supérieure. Changer le modèle demande d'adapter `answer.ts` (réflexion active par défaut, comptée dans `max_tokens`).

## Requête de suivi

```sql
-- Les salutations et remerciements (model = 'small-talk', depuis le 06/12/2026) ne sont pas des questions.
select date_trunc('week', created_at) semaine,
       count(*) filter (where fallback_triggered) refus,
       count(*) filter (where model is distinct from 'small-talk') total,
       round(100.0 * count(*) filter (where fallback_triggered) / nullif(count(*) filter (where model is distinct from 'small-talk'), 0)) pct,
       count(*) filter (where model = 'small-talk') accueil
from assistant_queries group by 1 order by 1 desc;

-- Depuis le 10/12/2026 : questions sans réponse parce que Claude était injoignable (crédit, panne)
select created_at::date jour, channel, count(*) from assistant_queries
where model = 'unavailable' group by 1, 2 order by 1 desc;

-- Depuis M1 : les sujets que les étudiants ont demandé d'ajouter (« On l'ajoute à nos guides »)
select created_at::date jour, channel, country, question
from assistant_queries where requested order by created_at desc limit 100;
```
