'use client';

// Suivi déclaratif des appels à l'action : tout élément portant `data-cta="identifiant"`
// (et optionnellement `data-cta-location="emplacement"`) émet `cta_click` au clic.
// Les composants serveur peuvent ainsi être suivis sans devenir des composants client.
// Exemple : <Link href="/simulateur" data-cta="simulateur" data-cta-location="hero">…</Link>

import { useEffect } from 'react';
import { track } from '@/lib/analytics';

export default function AnalyticsListener() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-cta]');
      if (!el) return;
      const href = el instanceof HTMLAnchorElement ? el.getAttribute('href') ?? undefined : undefined;
      let destination: string | undefined;
      if (href) {
        try { destination = new URL(href, window.location.origin).pathname; } catch { destination = undefined; }
      }
      track('cta_click', {
        cta_id: el.dataset.cta ?? 'unknown',
        cta_location: el.dataset.ctaLocation || window.location.pathname.split('/')[1] || 'home',
        ...(destination ? { destination } : {}),
      });
    }
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
