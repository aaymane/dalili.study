# Plan de mesure — Dalili (GA4 + base produit)

Propriété GA4 : `G-95T08PB2MV` (chargée via `@next/third-parties` dans `app/layout.tsx`). Conteneur GTM `GTM-WTNNC952` : **vide** au 30/11/2026.

## Principes non négociables
1. **Aucune donnée personnelle vers GA4** : ni email, nom, téléphone, contenu de question, document, identifiant Supabase. Paramètres autorisés : identifiants techniques courts (source, outil, pays sélectionné, langue, emplacement de CTA, cluster).
2. Un événement « succès » ne part **qu'après réponse serveur OK** (`res.ok && data.ok`), jamais au clic.
3. Un seul point d'émission : `lib/analytics.ts` (à créer, généralise `lib/assistant/track.ts`). Noms en `snake_case`, typés par union TypeScript.
4. La base Supabase reste la **source de vérité des volumes** (inscriptions, questions) ; GA4 sert à l'attribution (page d'arrivée, canal, cluster).
5. Pas d'exclusion arbitraire de pays : on **segmente** (comparaison « engagement < 10 s » / pays) plutôt que filtrer.

## Typologie et événements

| Niveau | Événement | Déclencheur exact | Paramètres | Événement clé GA4 ? | État au 30/11 |
|---|---|---|---|---|---|
| Micro | `cta_click` | clic sur un CTA produit (article, accueil, nav) | `cta_id`, `cta_location`, `destination` | non | absent |
| Micro | `assistant_open` | ouverture du panneau | `channel` | non | ✅ depuis 30/10 |
| Micro | `simulator_start` | 1re interaction avec le simulateur | `tool` = simulateur\|calendrier\|comparateur | non | absent |
| Activation | `assistant_first_question` | 1re question **de la session** (sessionStorage) | `channel`, `lang?` | **oui** | absent |
| Activation | `assistant_question` | chaque question | `channel`, `follow_up` | non | ✅ depuis 30/10 |
| Activation | `simulator_complete` | résultat affiché / PDF envoyé avec succès | `tool` | **oui** | absent |
| Lead | `checklist_download` | PDF généré et téléchargé (succès du `fetch` `/api/checklist`) | — | **oui** | absent (file_download aveugle au `blob:`) |
| Lead | `waitlist_signup` | `/api/subscribe` OK | `source` = web\|blog_cta\|about\|simulateur\|calendrier\|comparateur | **oui** | absent |
| Commercial | `partner_form_submit` | `/api/partenaires` OK | `partner_kind` | **oui** | absent |
| Qualité | `assistant_fallback` | réponse de repli | `channel`, `follow_up` | non | ✅ depuis 30/10 |

Les événements clés sont à **déclarer dans GA4 Admin** (action manuelle à valider par le fondateur, ou par Claude sur autorisation explicite). Supprimer/ignorer les événements clés par défaut inutilisés (`close_convert_lead`, `purchase`, `qualify_lead`).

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

## Questions ouvertes (décisions fondateur)
- Consentement (CNIL) : mettre en place Consent Mode v2 + bandeau ? Impact attendu : baisse des sessions mesurées.
- Conserver ou retirer le conteneur GTM vide ?
- Collecte automatique des données fournies par l'utilisateur dans GA4 : à désactiver si active.
