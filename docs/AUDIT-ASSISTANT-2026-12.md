# Audit des conversations réelles de l'assistant — 06/12/2026

> Base : `assistant_queries` (production, lecture seule), du 24/07 au 05/12/2026.
> Extraction anonymisée : masquage des données personnelles, plus masquage manuel des noms et adresses. Elle est conservée dans `.seo-private/audits/`, jamais dans le dépôt.
> Ce document ne contient **que des reformulations** : aucune question citée telle quelle, aucun détail permettant de reconnaître un étudiant.
> La recherche des messages refusés a été rejouée avec l'index actuel (Voyage + `match_content_chunks`) et le seuil actuel de 0,55, à partir de la requête de recherche enregistrée.

## 1. Volume et limites

| | Messages | Conversations |
|---|---|---|
| Total enregistré | 231 | — |
| Hors tests internes (16 sessions exclues) | **149** | **90** (18 dans l'app, 27 de plusieurs messages) |
| Refus (fallback) | **67** (45 %) | — |

Répartition des 67 refus :
- 4 salutations, corrigées par la PR #27 ;
- 2 sur un index vide, en juillet ;
- 61 autres. Avec l'index et le seuil actuels, 32 de ces 61 passeraient aujourd'hui ; **29 restent refusés**.

**Limites**
- Les **réponses ne sont pas enregistrées**, seulement les questions. Le ton des réponses ne peut donc être jugé que par le prompt système, le texte de refus et les retours.
- **Aucun retour** (pouce) n'a été enregistré sur la période.
- Les 123 premiers messages (avant le 19/10) ont été enregistrés avant le masquage automatique des données personnelles.

## 2. Langues

- Les étudiants réels écrivent presque tous en **français**, souvent sans accents, avec des fautes ou du franglais.
- L'arabe, la darija et l'anglais n'apparaissent que dans les sessions de test internes.
- Deux messages en **espagnol** ont été détectés comme du français et ont reçu un refus en français.
- Un message franglais (« aller en France depuis le Maroc ») est refusé à 0,541, juste sous le seuil.
- Conséquence : la priorité est la **robustesse au français réel** (fautes, abréviations, messages courts), plus que l'ajout de langues.

## 3. Problèmes observés (29 refus restants, regroupés)

| # | Problème | Exemples reformulés | Cause | Piste |
|---|---|---|---|---|
| P1 | **Question de confiance refusée, puis frustration** | « d'où viennent tes informations ? » refusé, puis « vous êtes nuls ? », puis « ce chat est nul » (une même conversation) | aucune page ne répond à « d'où viens-tu » ; le refus vexe | les 2 réponses fixes restantes du §4 (`GUIDES-A-ECRIRE.md`) : provenance, jamais refusée, et frustration |
| P2 | **Message sans contexte** | « donnez-moi les étapes », « comment faire pour consulter », « les procédures de l'université » | aucune information sur le sujet ni le pays ; le refus est sec | **refus qui pose une question** : « Tu parles de quelle étape : Campus France, visa, logement… ? Et depuis quel pays ? » |
| P3 | **Profil sans question** | « j'ai un DEUST », « je suis diplômé en licence appliquée » | l'étudiant se présente et attend qu'on le guide | même refus qui relance : « Qu'est-ce que tu veux faire en France avec ce diplôme ? » |
| P4 | **Un seul mot ou une seule entité** | un nom de ville seul, alors que le guide de cette ville existe (0,512) | le vecteur d'un mot seul est trop pauvre | raccourci déterministe : si le message est un nom de ville ou de pays couvert par un guide, proposer ce guide |
| P5 | **Fautes sur les termes clés** | « bloquage » pour « blocage » (mineur, app, 0,496) | le lexique ne connaît pas la variante | ajouter les variantes fréquentes au lexique (`expandWithGlossary`) |
| P6 | **Garant ambigu** | garant en France sans préciser (0,444) ; un cousin comme garant (0,545, le bon guide est 1er mais sous le seuil) | « garant » couvre le logement et, à tort, les ressources du visa | entrée de lexique « garant » orientée logement ; revoir le seuil seulement avec le benchmark |
| P7 | **Reformulation avec le message précédent** | « c'est quoi le compte bloqué » rattaché au sujet précédent (bourse) ; « l'université de Toulouse » rattachée à la médecine | `condenseQuestion` mélange une question autonome avec la précédente | ne pas reformuler une question qui se suffit à elle-même (définition, « c'est quoi ») ; à mesurer sur le benchmark |
| P8 | **Navigation dans l'app** | « où sont les mentors ? » | l'assistant ne connaît pas l'app | 3 ou 4 réponses d'aide à l'app (mentors, parcours, rappels), seulement si le site documente ces fonctions |
| P9 | **Étape du parcours sans guide** | bouton « Explique-moi » de l'étape « ligne téléphonique française » refusé (0,42) | aucun guide SIM ou téléphone indexé | contrôle automatique : chaque étape du parcours doit trouver au moins un passage au-dessus du seuil |
| P10 | **Hors sujet ou hors périmètre** | Canada, voyager avec un animal, un pays non couvert, l'accès au compte Études en France | hors périmètre ou guide absent | refus qui dit clairement le périmètre (France, études) ; ne pas élargir sans guide |
| P11 | **Manques de contenu réels** | bourse d'une prépa tunisienne, titre RNCP 7 d'une école d'informatique pour l'alternance, résident d'un pays tiers avec un bac tunisien | pas de guide | candidats pour le backlog de contenus (avec « On l'ajoute à nos guides ») |
| P12 | **Inversion des rôles et messages vides** | « comment je peux t'aider ? », touches au hasard | — | réponse d'accueil seulement si le message est sans contenu ; pas de règle supplémentaire |

**Risques de fausse réponse** (messages qui passeraient aujourd'hui, mais sur un guide inadapté) :
- un pays hors périmètre passe à 0,555 avec un guide d'un autre pays ;
- l'accès au compte Études en France passe à 0,557 avec le guide OFII.

Le seuil seul ne protège pas de ces cas. Le prompt doit continuer à refuser quand les sources ne répondent pas à la question.

## 4. Impression « robotique »

- Le seul retour explicite vise la **voix de l'app** : lecture à voix haute jugée monotone, sans intonation ni pauses. Elle relève de l'app (`speech.ts`, dépôt `dalili-app`), qui n'est **pas modifiable depuis ce projet** : à transmettre à l'équipe app.
- Côté texte, l'impression robotique vient surtout du **refus identique** pour des messages très différents : salutation, provenance, message vague, profil.
- Les réponses fixes (§4) et un refus qui relance corrigent l'essentiel sans multiplier les règles.

## 5. Recommandations, par ordre

1. **Réponses fixes « provenance » et « frustration »** (§4), après la fusion de la PR #27, dans `small-talk.ts`.
   - Détection stricte : message court, adressé à l'assistant, **sans aucun terme du domaine**. « D'où vient le montant du compte bloqué ? » reste une vraie question.
   - Pas de quota dans l'app, comme les salutations.
   - Tests négatifs : une frustration contre la procédure (« c'est nul, mon visa est refusé ») suit le circuit normal, et la détection de détresse garde la priorité.
2. **Refus qui relance** (P2, P3, P10). Le texte de refus devient une question de précision quand le message est court ou sans question. Il reste déterministe, sans IA. C'est un changement de texte, avec le contrat d'événements inchangé.
3. **Lexique** : variantes « bloquage » et « garant » (P5, P6), avec un test pour chacune.
4. **Raccourci entité** (P4) : ville ou pays seul → guide correspondant.
5. **Contrôle des étapes du parcours** (P9), en CI ou en script : chaque titre d'étape doit trouver un passage au-dessus du seuil.
6. **Reformulation** (P7) : ne pas condenser une question autonome. À valider sur le benchmark avant de toucher au seuil.

## 6. Décisions pour le fondateur

- **Enregistrer les réponses** (texte, ou au moins longueur et sources citées) pour juger le ton et les erreurs. Aujourd'hui, seule la question est conservée. C'est un ajout de colonne dans la base partagée : migration par le circuit de l'app, avec mise à jour de la politique de confidentialité si nécessaire.
- **Retours** : aucun pouce enregistré en 4 mois. Rendre le bouton plus visible, ou demander un retour après un refus ?
- **Voix de l'app** : à transmettre à l'équipe app.

## 7. Requête de suivi (agrégats, sans contenu)

```sql
-- Part des refus par semaine, hors accueil (model = 'small-talk')
select date_trunc('week', created_at) semaine,
       count(*) filter (where model is distinct from 'small-talk') questions,
       count(*) filter (where fallback_triggered) refus,
       round(100.0 * count(*) filter (where fallback_triggered)
             / nullif(count(*) filter (where model is distinct from 'small-talk'), 0)) pct
from assistant_queries group by 1 order by 1 desc;
```
