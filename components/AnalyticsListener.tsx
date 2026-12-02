'use client';

// Suivi déclaratif des appels à l'action : tout élément portant `data-cta="identifiant"`
// (et optionnellement `data-cta-location="emplacement"`) émet `cta_click` au clic.
// Les composants serveur peuvent ainsi être suivis sans devenir des composants client.
// Exemple : <Link href="/simulateur" data-cta="simulateur" data-cta-location="hero">…</Link>
//
// Les liens vers un produit Dalili (outils, assistant, checklist) sont aussi suivis sans attribut :
// un lien Markdown d'article vers /calendrier émet cta_click { cta_id: 'calendrier', cta_location: 'blog_inline' }.
// Paramètres envoyés : identifiants techniques et chemins internes uniquement (jamais de paramètre d'URL).

import { useEffect } from 'react';
import { track, type CtaType } from '@/lib/analytics';

/** Chemins des produits Dalili suivis automatiquement, et leur nature. */
const PRODUCT_PATHS: Record<string, CtaType> = {
  '/calendrier': 'tool',
  '/simulateur': 'tool',
  '/comparer': 'tool',
  '/assistant': 'assistant',
  '/checklist': 'checklist',
};

function ctaType(ctaId: string, destination: string | undefined): CtaType {
  if (destination === 'external') return 'external';
  if (destination && PRODUCT_PATHS[destination]) return PRODUCT_PATHS[destination];
  if (ctaId === 'waitlist') return 'waitlist';
  if (ctaId === 'assistant') return 'assistant';
  if (ctaId === 'checklist') return 'checklist';
  return 'content';
}

export default function AnalyticsListener() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as Element | null;
      const el = target?.closest<HTMLElement>('[data-cta]') ?? null;
      const link = (el instanceof HTMLAnchorElement ? el : target?.closest<HTMLAnchorElement>('a[href]')) ?? null;

      let destination: string | undefined;
      const href = link?.getAttribute('href');
      if (href) {
        try {
          const url = new URL(href, window.location.origin);
          destination = url.origin === window.location.origin ? url.pathname : 'external';
        } catch {
          destination = undefined;
        }
      }

      const section = window.location.pathname.split('/')[1] || 'home';
      let ctaId: string;
      let location: string;
      if (el) {
        ctaId = el.dataset.cta ?? 'unknown';
        location = el.dataset.ctaLocation || section;
      } else if (destination && PRODUCT_PATHS[destination]) {
        // Lien simple vers un produit Dalili (ex. lien d'article) : suivi automatique.
        ctaId = destination.slice(1);
        location = `${section}_inline`;
      } else {
        return;
      }

      track('cta_click', {
        cta_id: ctaId,
        cta_location: location,
        cta_type: ctaType(ctaId, destination),
        ...(destination ? { destination } : {}),
      });
    }
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
