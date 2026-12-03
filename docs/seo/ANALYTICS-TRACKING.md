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
| **Conversion** | `partner_form_submit` | `/api/partenaires` répond `saved: true` (demande réellement enregistrée ; jamais pour le piège à robots) | `partner_kind` | **validé le 03/12** ; à cocher dans GA4 dès sa première réception (l'interface ne permet de marquer qu'un événement déjà reçu) | aucun (0 lead depuis le 30/11) |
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

## Inscription de test contrôlée en production (DATA-005, à faire par le fondateur après le déploiement du chantier 3)

Adresse : ton adresse Gmail habituelle avec un suffixe, par exemple `prenom+s8test@gmail.com` (même boîte de réception). Toute adresse dont la partie locale se termine par `+…test…` est marquée `metadata.test = true` à l'enregistrement (`isTestEmail`, `lib/waitlist-metadata.ts`) : elle suit le circuit réel mais reste identifiable.

1. **Préparation** : fenêtre de navigation privée ; clique **Accepter** dans le bandeau « Mesure d'audience » (sans cela, GA4 ne reçoit rien) ; GA4 ouvert sur **Rapports > Temps réel** dans une autre fenêtre. Note l'heure de début.
2. **PDF sans liste d'attente** : arrive par un article (ex. `/blog/campus-france-calendrier-2026-2027`), clique le lien vers `/calendrier`, génère un calendrier et demande le PDF avec `prenom+s8pdf@gmail.com`, **case non cochée**. Attendu : PDF reçu ; GA4 `email_form_view`, `tool_pdf_sent` (`waitlist_opt_in` = false), **aucun** `waitlist_signup` ; notification interne « PDF seul », sans l'adresse.
3. **Première inscription** : même page, adresse `prenom+s8test@gmail.com`, **case cochée**. Attendu : PDF reçu ; GA4 `tool_pdf_sent` (true) puis `waitlist_signup` (source `calendrier`), une seule fois.
4. **Seconde inscription** : va sur `/simulateur`, termine la simulation (le budget s'affiche sans email), demande le PDF avec la même adresse `+s8test`, case cochée. Attendu : `tool_pdf_sent`, **pas** de `waitlist_signup` (inscrit existant : aucune nouvelle conversion).
5. **Préviens Claude**, qui lit uniquement ces deux adresses de test, sans rien modifier :
   - `+s8test` : `source` = `calendrier` (première origine conservée), `metadata.sources` = calendrier puis simulateur, `signups` = 2, `first_landing` = l'article, `tools` = calendrier et simulateur, `test` = true ;
   - `+s8pdf` : **aucune ligne** (adresse non conservée).
6. **Exclusion des KPI** : supprime ensuite la ligne `+s8test` depuis l'admin (les compteurs de l'admin proviennent de la vue `waitlist_stats`, qui ne peut pas filtrer sans migration). En attendant, les analyses de Claude excluent `metadata.test = true`. Dans GA4, la conversion de test est identifiable par son heure (étape 3) : la noter dans le changelog et la retrancher des bilans.

## Questions ouvertes (décisions fondateur)
- **Consentement (CONS-001, mis en place le 03/12/2026 à la demande du fondateur)** : bandeau « Mesure d'audience » (`components/ConsentManager.tsx`, `lib/consent.ts`), Refuser et Accepter identiques et côte à côte. Avant le choix ou après un refus : aucun script Google, aucun cookie `_ga`, `track()` ne fait rien. Après « Accepter » : GA4 chargé avec signaux publicitaires refusés (mode Consentement v2 : `ad_storage`, `ad_user_data`, `ad_personalization` = denied), Google Signals désactivé, cookies limités à 13 mois. Choix gardé 6 mois (localStorage `dalili-consent`), modifiable par « Gérer les cookies » (pied de page, `/confidentialite#cookies`) ; un retrait supprime les cookies `_ga*` et recharge la page. **Effet sur la mesure** : à partir du déploiement, GA4 ne compte plus que les visiteurs qui acceptent ; les comparaisons GA4 avant / après ne sont plus homogènes. Les bilans du 06/01/2027 s'appuient sur la Search Console (non concernée) et sur Supabase pour les inscriptions ; dans GA4, comparer des taux (conversions / sessions mesurées), pas des volumes.
- **GA4 par environnement (03/12/2026)** : chargé uniquement si `VERCEL_ENV === 'production'` et après « Accepter » ; les aperçus de PR et les tests locaux affichent le bandeau mais n'envoient aucun événement.
- Conserver ou retirer le conteneur GTM vide ?
- Collecte automatique des données fournies par l'utilisateur dans GA4 : à désactiver si active.
