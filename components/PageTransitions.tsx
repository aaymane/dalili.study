'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

interface ViewTransition { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void }
type TransitionDocument = Document & { startViewTransition?: (update: () => Promise<void>) => ViewTransition };

/** Au-delà, la page suivante n'était pas prête : on n'immobilise jamais l'écran plus longtemps. */
const MAX_WAIT = 320;

/**
 * Passage d'une page à l'autre sans coupure : la photo touchée devient le haut de la page suivante
 * (nom de transition « lieu », voir app/voyage.css). Navigateur sans View Transitions : navigation normale.
 */
export default function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const arrived = useRef<(() => void) | null>(null);

  useEffect(() => { arrived.current?.(); arrived.current = null; }, [pathname]);

  useEffect(() => {
    const doc = document as TransitionDocument;
    if (!doc.startViewTransition) return;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href]');
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.hash === '#waitlist') return; // s'ouvre en fenêtre (components/AppSignup.tsx)
      if (url.origin !== location.origin || url.pathname === location.pathname || /^\/(api|admin)\b|\.\w+$/.test(url.pathname)) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();
      const photo = link.closest('[data-lieu]')?.querySelector<HTMLElement>('.photo');
      if (photo?.offsetWidth) { document.documentElement.dataset.lieu = 'touche'; photo.style.setProperty('view-transition-name', 'lieu'); }
      const transition = doc.startViewTransition!(() => new Promise<void>((resolve) => {
        const done = () => { clearTimeout(limit); delete document.documentElement.dataset.lieu; photo?.style.removeProperty('view-transition-name'); resolve(); };
        const limit = setTimeout(() => { arrived.current = null; done(); transition.skipTransition(); }, MAX_WAIT);
        arrived.current = done;
        router.push(url.pathname + url.search + url.hash);
      }));
      // Transition interrompue : la navigation, elle, a eu lieu.
      const ignore = () => {};
      transition.ready.catch(ignore);
      transition.finished.catch(ignore);
    };
    // Capture : avant le gestionnaire de next/link, qui s'arrête si le clic est déjà pris en charge.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  return null;
}
