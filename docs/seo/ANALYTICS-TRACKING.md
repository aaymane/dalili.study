# Plan de mesure — Dalili (GA4 + base produit)

Propriété GA4 : `G-95T08PB2MV` (chargée via `@next/third-parties` dans `app/layout.tsx`). Conteneur GTM `GTM-WTNNC952` : **vide** au 30/11/2026.

## Principes non négociables
1. **Aucune donnée personnelle vers GA4** : ni email, nom, téléphone, contenu de question, document, identifiant Supabase. Paramètres autorisés : identifiants techniques courts (source, outil, pays sélectionné, langue, emplacement de CTA, cluster).
2. Un événement « succès » ne part **qu'après réponse serveur OK** (`res.ok && data.ok`), jamais au clic.
3. Un seul point d'émission : `lib/analytics.ts` (à créer, généralise `lib/assistant/track.ts`). Noms en `snake_case`, typés par union TypeScript.
4. La base Supabase reste la **source de vérité des volumes** (inscriptions, questions) ; GA4 sert à l'attribution (page d'arrivée, canal, cluster).
5. Pas d'exclusion arbitraire de pays : on **segmente** (comparaison « engagement < 10 s » / pays) plutôt que filtrer.

## Typologie et événements

| Niveau | Événement | Déclencheur exact | Paramètres | Événement clé GA4 ? | Reçu (28 j au 01/12) |
|---|---|---|---|---|---|
| Micro | `cta_click` | clic sur un élément `data-cta`, ou sur tout lien vers `/calendrier`, `/simulateur`, `/comparer`, `/assistant`, `/checklist` (`AnalyticsListener`) | `cta_id`, `cta_location` (ex. `blog_inline`, `home_tools`), `cta_type` = tool\|assistant\|waitlist\|checklist\|content\|external, `destination` (chemin interne, sans paramètre) | non | ✅ 8 (6 utilisateurs) |
| Micro | `assistant_open` | ouverture du panneau | `channel` | non | ✅ 25 |
| Micro | `simulator_start` | 1re interaction avec un outil, une fois par outil et par chargement | `tool` = budget\|calendrier\|comparateur | non | ✅ 1 |
| Micro | `email_form_view` | formulaire email d'un outil visible à 60 %, **une fois par outil et par chargement** (deux emplacements, un seul événement) | `tool`, `form_location` = above_steps\|below_steps | non | nouveau (S8) |
| Activation | `assistant_first_question` | 1re question **de la session** (sessionStorage) | `channel` | non | ✅ 3 (1,00 par utilisateur) |
| Activation | `assistant_question` | chaque question | `channel`, `follow_up` | non | ✅ 15 |
| Activation | `simulator_complete` | résultat affiché, **une fois par résultat distinct** (même pays et rentrée régénérés = 1) | `tool` | non (usage) | ✅ 1 |
| Activation | `tool_pdf_sent` | PDF d'un outil envoyé par email (réponse serveur OK) | `tool`, `waitlist_opt_in` | non (usage) | nouveau (S8) |
| Activation | `checklist_download` | clic sur le téléchargement de la checklist (pas d'email collecté) | `cta_location` | non (usage) | ✅ 2 |
| **Conversion** | `waitlist_signup` | **nouvel inscrit** confirmé par le serveur (réponse `waitlist: 'new'`) ; un inscrit déjà présent ou un PDF sans case cochée n'émettent rien | `source` = home\|blog_cta\|about\|budget\|calendrier\|comparateur | **oui, depuis le 02/12/2026** | ✅ 1 |
| **Conversion** | `partner_form_submit` | `/api/partenaires` OK | `partner_kind` | à marquer (validation) | aucun (0 lead depuis le 30/11) |
| Qualité | `assistant_fallback` | réponse de repli | `channel`, `follow_up` | non | ✅ 3 |

**Conversions et usage (02/12/2026)** : seules `waitlist_signup` et `partner_form_submit` sont des conversions (`funnel_stage` = lead / commercial). Tout le reste mesure l'usage des outils et de l'assistant. `checklist_download` est passé de `lead` à `activation` : aucun contact n'est collecté.

**Tunnel du calendrier (CRO-003)** : `page_view` de `/calendrier` → `simulator_start` → `simulator_complete` (calendrier généré) → `email_form_view` → `tool_pdf_sent` → `waitlist_signup` (si case cochée et nouvel inscrit). Pas de test A/B tant que le trafic reste faible (12 vues en trois mois) : mesurer après le renforcement du maillage vers `/calendrier`.

**Écart du 01/12** : GA4 compte 1 `waitlist_signup`, mais aucune ligne n'a été créée en base depuis le 30/11. Explication la plus probable : un inscrit existant s'est réinscrit, ce qui émettait l'événement sans nouvel inscrit (corrigé au sprint 8 : événement seulement pour `waitlist: 'new'`).

Les événements clés sont à **déclarer dans GA4 Admin** (action manuelle à valider par le fondateur, ou par Claude sur autorisation explicite). `waitlist_signup` : marqué le 02/12/2026 sur autorisation du fondateur. Supprimer/ignorer les événements clés par défaut inutilisés (`close_convert_lead`, `purchase`, `qualify_lead`).

## Fichiers à instrumenter (sprint 1)
| Événement | Fichier |
|---|---|
| `waitlist_signup` | `components/EmailCapture.jsx`, `components/blog/WaitlistCTA.tsx`, `components/AboutJoinForm.tsx` |
| `simulator_*` | `components/SimulateurBudget.tsx`, `components/CalendrierOutil.tsx`, `components/ComparateurVilles.tsx` |
| `checklist_download` | `components/checklist/DownloadBtn.tsx` |
| `partner_form_submit` | `components/PartnerForm.tsx` |
| `assistant_first_question` | `components/AssistantPanel.tsx` |
| `cta_click` | `components/OpenAssistantButton.tsx`, CTA d'articles (sprint 2) |

## Tunnel cible
Google / assistant IA → page d'arrivée (cluster) → lecture (scroll 50 %) → `cta_click` → `assistant_open` / outil → `assistant_first_question` / `simulator_complete` → `waitlist_signup` / `checklist_download` → retour (2e session, 30 j).

Dimension personnalisée recommandée : `content_cluster` (envoyée avec `page_view` depuis la page article, valeurs de `CLUSTER_MAP` dans `lib/blog.ts`) pour mesurer la conversion par thème.

## Référence de départ (avant instrumentation)
| Mesure | Valeur | Source |
|---|---|---|
| Sessions | 5 215 (90 j) | GA4 1/9–29/11 |
| Inscriptions (toutes sources) | 44 (31 web, 13 simulateur) | Supabase `waitlist`, 1/9–30/11, agrégat |
| Questions assistant site | 75 (sept. 36, oct. 25, nov. 14) | Supabase `assistant_queries`, agrégat |
| Taux de repli assistant (site) | 42 % sept., 44 % oct., 21 % nov. | idem |
| Leads partenaires | 1 | Supabase `partner_leads` |
| Taux session → lead (approx.) | ≈ 0,8 % | 44 / 5 215 |

## Vérification (procédure)
1. `npm run dev`, GA4 **DebugView** (extension Tag Assistant ou `debug_mode`), déclencher chaque événement une fois → 1 seul hit, bons paramètres, aucun email.
2. Test négatif : réponse API en erreur → aucun événement succès.
3. Réseau : inspecter la requête `collect` (paramètres `ep.*`) pour confirmer l'absence de PII.
4. Après déploiement : rapports Temps réel puis Événements (J+1) ; marquer les événements clés.

## Inscription de test contrôlée en production (procédure, à faire par le fondateur)
1. Fenêtre de navigation privée ; arriver par un article (ex. `/blog/campus-france-calendrier-2026-2027`), puis aller sur `/calendrier` par un lien.
2. Choisir un pays et une rentrée, puis demander le PDF avec **une adresse de test à soi**, par exemple ton adresse habituelle avec un suffixe `+s8test`. **Cocher** la case liste d'attente.
3. Vérifier : email reçu avec le PDF ; GA4 **Temps réel** : `simulator_complete`, `email_form_view`, `tool_pdf_sent`, `waitlist_signup` (source `calendrier`).
4. Recommencer depuis `/simulateur` avec la même adresse : `tool_pdf_sent` attendu, **pas** de `waitlist_signup` (inscrit existant).
5. Prévenir Claude, qui lit la ligne de cette seule adresse de test : `source` = `calendrier` (première origine conservée), `metadata.sources` = calendrier puis simulateur, `signups` = 2, `first_landing` = l'article. Rien n'est modifié.
6. Supprimer la ligne de test ensuite, depuis l'admin ou sur autorisation explicite.

## Questions ouvertes (décisions fondateur)
- Consentement (CNIL) : mettre en place Consent Mode v2 + bandeau ? Impact attendu : baisse des sessions mesurées.
- Conserver ou retirer le conteneur GTM vide ?
- Collecte automatique des données fournies par l'utilisateur dans GA4 : à désactiver si active.
