'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Photo from './Photo';
import { cloudSet } from '@/lib/photo';
import { summary } from '@/lib/deadline';
import type { HomeDeadline } from '@/lib/home-deadlines';
import type { GlobeHandle } from './FlightGlobe';

const FlightGlobe = dynamic(() => import('./FlightGlobe'), { ssr: false });

const FROM: Record<string, string> = {
  maroc: 'Du Maroc', algerie: 'D’Algérie', tunisie: 'De Tunisie', senegal: 'Du Sénégal',
  cameroun: 'Du Cameroun', liban: 'Du Liban', 'cote-ivoire': 'De Côte d’Ivoire',
};

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
/** Avancement lissé de `p` entre deux moments de la scène. */
const phase = (p: number, from: number, to: number) => {
  const t = clamp((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/**
 * La seule scène du site : la Terre et ta route, la plongée vers Paris à travers les nuages, puis les quais au matin.
 * Pilotée par le défilement, réversible. Seuls transform et opacity changent ; rien n'est calculé
 * hors écran ni à l'arrêt. Sans JavaScript ou en mouvement réduit : la nuit, fixe.
 */
export default function CrossingScene({ country, deadline, children }: { country: string | null; deadline: HomeDeadline; children: ReactNode }) {
  const globe = useRef<GlobeHandle | null>(null);
  // La place de l'avion dépend du jour du visiteur : calculée après l'affichage.
  const [flown, setFlown] = useState<number | null>(null);
  useEffect(() => setFlown(summary(deadline).flown), [deadline]);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = (name: string) => section.querySelector<HTMLElement>(`[data-layer="${name}"]`)!;
    const dawn = layer('dawn'), stars = layer('stars'), far = layer('far'), mid = layer('mid');
    const haze = layer('haze'), city = layer('city'), line = layer('line');
    const lead = section.querySelector<HTMLElement>('.hero-lead');

    const draw = (p: number) => {
      const w = window.innerWidth, h = window.innerHeight;
      const climb = phase(p, 0, 0.5);
      const land = phase(p, 0.36, 0.78);
      dawn.style.opacity = String(phase(p, 0.12, 0.36));
      stars.style.opacity = String(1 - phase(p, 0.1, 0.36));
      far.style.transform = `translate3d(${-p * w * 0.1}px, ${-climb * h * 0.6}px, 0)`;
      mid.style.transform = `translate3d(${p * w * 0.12}px, ${-climb * h * 1.05}px, 0) scale(${1 + climb * 0.12})`;
      // La brume monte avec les nuages, cache le passage du ciel à la photo, puis s'ouvre.
      globe.current?.scroll(p);
      haze.style.transform = `translate3d(0, ${(1 - phase(p, 0.09, 0.36)) * 100}%, 0)`;
      haze.style.opacity = String(1 - phase(p, 0.37, 0.58));
      city.style.opacity = p > 0.36 ? '1' : '0';
      city.style.transform = `scale(${1.14 - land * 0.14})`;
      // Le titre s'efface avant l'aube : jamais de blanc sur blanc.
      if (lead) lead.style.opacity = String(1 - phase(p, 0.12, 0.27));
      const show = phase(p, 0.54, 0.68);
      line.style.opacity = String(show);
      line.style.transform = `translate3d(0, ${(1 - show) * 28}px, 0)`;
    };

    const target = () => clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - window.innerHeight));
    let p = target(), visible = false, running = false, last = 0, frame = 0;
    // Amorti selon le temps écoulé : même ressenti à 60 et à 120 Hz.
    const loop = (now: number) => {
      const dt = last ? Math.min(now - last, 100) : 16.7;
      last = now;
      const goal = target(), gap = goal - p;
      p = Math.abs(gap) < 0.0005 ? goal : p + gap * (1 - Math.exp(-dt / 80));
      draw(p);
      if (visible && p !== goal) frame = requestAnimationFrame(loop);
      else { running = false; last = 0; }
    };
    const wake = () => {
      if (running || !visible) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };
    const refresh = () => { draw(p); wake(); };
    draw(p);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { p = Math.abs(target() - p) > 0.5 ? target() : p; wake(); }
    }, { rootMargin: '30% 0px' });
    observer.observe(section);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', refresh);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', refresh);
    };
  }, []);

  const image = (name: string, width: number, height: number, sizes: string, widths: [number, ...number[]]) => (
    // eslint-disable-next-line @next/next/no-img-element -- calques déjà compressés, dimensions fixes
    <img src={`/images/accueil/${name}.webp`} srcSet={cloudSet(name, ...widths)} sizes={sizes} alt="" width={width} height={height} decoding="async" draggable={false} />
  );

  return (
    <section ref={sectionRef} className="crossing" aria-label="Ton départ">
      <div className="crossing-stage">
        <div aria-hidden="true">
          <div className="crossing-fill crossing-sky" />
          <div data-layer="dawn" className="crossing-fill crossing-dawn" />
          <div data-layer="stars" className="crossing-fill crossing-stars" />
          {flown !== null && <FlightGlobe flight={{ key: deadline.key, flown }} handle={globe} />}
          <div data-layer="far" className="crossing-far">{image('nuages-loin', 1200, 300, '(max-width: 767px) 200vw, 120vw', [1200, 2400, 3840])}</div>
          <div data-layer="mid" className="crossing-mid">{image('nuages-milieu', 1200, 420, '(max-width: 767px) 200vw, 130vw', [1200, 2400, 3840])}</div>
          <div data-layer="city" className="crossing-fill crossing-city">
            <Photo name="accueil/paris" style={{ '--x': '55%' } as React.CSSProperties} tall="(max-aspect-ratio: 3/5)" phone sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" loading="eager" fetchPriority="low" />
          </div>
          <div data-layer="haze" className="crossing-haze" />
        </div>
        <p data-layer="line" className="crossing-line">
          {(country && FROM[country]) || 'De chez toi'} à&nbsp;la&nbsp;France, une&nbsp;étape après l’autre.
        </p>
      </div>
      <div className="crossing-hero">{children}</div>
      <div className="crossing-run" aria-hidden="true" />
    </section>
  );
}
