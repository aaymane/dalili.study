# Journal SEO / GEO / Tracking

Chaque entrée : date · ID backlog · fichiers · URL concernées · état avant (title/meta/H1/position si page à trafic) · tests réalisés · date de relecture.

## 2026-11-30 — Sprint 0 : validation de l'audit (aucune modification du site)
- Audit Excel (20 onglets) et rapport stratégique relus ; données brutes copiées dans `/.seo-private/` (ignoré par Git, ajouté à `.gitignore`).
- Re-vérifications production : og:image articles 500, `/og-image.jpg` 404, `/logo.png` 404, `/pays` 404, canonical légales → accueil, JSON-LD dupliqué sur l'accueil.
- Cause de l'erreur 500 OG identifiée et reproduite : dégradé CSS sans direction non supporté par Satori. Correctif validé en test isolé (non appliqué).
- GSC : page compte bloqué 77 vs 143 clics (28 j), CTR 2,5 → 1,7 %.
- GTM-WTNNC952 constaté vide. Aucun consentement cookies.
- Supabase (lecture seule, agrégats) : 44 inscriptions et 75 questions assistant site sur 1/9–30/11 ; repli assistant ≈ 40 %.
- Documentation créée : `docs/seo/*`.
- Limites : GA4 Admin non chargé ; PSI non relancé ; Semrush et assistants IA tiers non consultés.

## Référence avant sprint 1 (à comparer à J+28)
| Indicateur | Valeur |
|---|---|
| Clics GSC 28 j | 849 |
| Impressions GSC 28 j | 84 k |
| CTR 28 j | 1,0 % |
| Pages indexées / non indexées | 91 / 52 |
| « Explorée, non indexée » | 34 |
| og:image valides | ≈ 1 page (checklist) |
| Événements clés GA4 | 0 |
| Inscriptions (Supabase, nov.) | 15 |
