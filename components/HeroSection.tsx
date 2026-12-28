'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { loadGsap } from '@/lib/lazy-gsap';
import BoardingPass from './BoardingPass';
import type { HomeDeadline } from '@/lib/home-deadlines';

const PlaneCinematic = dynamic(() => import('./PlaneCinematic'), { ssr: false, loading: () => null });
const ParisSkyline   = dynamic(() => import('./ParisSkyline'),   { ssr: false });

interface Props {
  revealed?: boolean;
  intro?: 'pending' | 'playing' | 'played' | 'skipped';
  deadlines: HomeDeadline[];
  rentreeLabel: string;
  verifiedAt: string;
}

/**
 * Premier écran de l'accueil. Un seul écran, sans défilement imposé : le texte et le billet sont
 * lisibles dès le HTML ; l'avion (ordinateur seulement) arrive puis décolle quand on défile.
 */
export default function HeroSection({ revealed = false, intro = 'skipped', deadlines, rentreeLabel, verifiedAt }: Props) {
  const [wide, setWide] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const planeRef   = useRef<HTMLDivElement>(null);
  const flightRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWide(window.matchMedia('(min-width: 1024px)').matches);
  }, []);

  useEffect(() => {
    if (!revealed || !wide) return;
    let cancelled = false;
    let cleanup = () => {};

    loadGsap().then(({ gsap }: { gsap: typeof import('gsap').gsap }) => {
      if (cancelled || !sectionRef.current || !planeRef.current || !flightRef.current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set(planeRef.current, { opacity: 1 });
        return;
      }
      const ctx = gsap.context(() => {
        // Arrivée (calque intérieur) et décollage au défilement (calque extérieur) : deux calques,
        // pour que les deux mouvements ne se disputent jamais la même transformation.
        gsap.fromTo(planeRef.current,
          { xPercent: 60, yPercent: -45, rotate: -8, opacity: 0 },
          { xPercent: 0, yPercent: 0, rotate: 0, opacity: 1, duration: 1.5, ease: 'power3.out' },
        );
        gsap.to(flightRef.current, {
          xPercent: -70, yPercent: -30, rotate: 7, ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
        });
      }, sectionRef);
      cleanup = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [revealed, wide]);

  return (
    <section ref={sectionRef} className="hero-section">
      <div className="hero-skyline" aria-hidden="true">
        {wide && <ParisSkyline revealed={revealed} />}
      </div>
      <div ref={flightRef} className="hero-flight" aria-hidden="true">
        <div ref={planeRef} className="hero-plane">{wide && <PlaneCinematic />}</div>
      </div>
      <div className="hero-content" data-in={intro === 'playing' ? 'false' : intro === 'played' ? 'true' : undefined}>
        <BoardingPass deadlines={deadlines} rentreeLabel={rentreeLabel} verifiedAt={verifiedAt} />
      </div>
    </section>
  );
}
