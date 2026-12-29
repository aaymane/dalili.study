'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type TouchEvent } from 'react';
import Link from 'next/link';
import PhotoFade from '../PhotoFade';
import { getOfficialRent, monthlyRent } from '@/lib/official-rent';
import { useCount } from '@/lib/use-count';
import { saveTrip, useTrip } from '@/lib/trip';

export interface StageCity { slug: string; name: string; tagline: string; photo?: string }

const typo = (text: string) => text.replace(/'/g, '’').replace(/ — /g, ', ');

/** Plein écran : tu touches une ville, tu y es. Son loyer officiel s'affiche avec elle. */
export default function CityStage({ cities, title, lead }: { cities: StageCity[]; title: ReactNode; lead: ReactNode }) {
  const rows = cities
    .map((city) => { const rent = getOfficialRent(city.name); return { ...city, rent: rent ? monthlyRent(rent) : 0 }; })
    .sort((a, b) => a.rent - b.rent);
  const [index, setIndex] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const hover = useRef<ReturnType<typeof setTimeout>>();
  const touch = useRef<number | null>(null);
  const city = rows[index];
  const rent = useCount(city.rent);
  const trip = useTrip();
  const mine = trip.city?.slug === city.slug;

  useEffect(() => () => clearTimeout(hover.current), []);
  // Déjà une ville sur le billet : la page s'ouvre dessus.
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current || !trip.city) return;
    saved.current = true;
    const at = rows.findIndex((row) => row.slug === trip.city?.slug);
    if (at >= 0) setIndex(at);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois, à l'arrivée
  }, [trip.city]);
  // La ville choisie reste au centre de la liste, sans faire bouger la page.
  useEffect(() => {
    const box = rail.current;
    const item = box?.children[index] as HTMLElement | undefined;
    if (!box || !item) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ left: item.offsetLeft - (box.clientWidth - item.clientWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }, [index]);

  const step = (move: number) => setIndex((i) => (i + move + rows.length) % rows.length);
  const onKey = (event: KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (index + move + rows.length) % rows.length;
    setIndex(next);
    (rail.current?.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };
  const onTouchEnd = (event: TouchEvent) => {
    const dx = touch.current === null ? 0 : event.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 56) step(dx < 0 ? 1 : -1);
  };

  return (
    <header className="stage">
      <PhotoFade photos={Object.fromEntries(rows.map((row) => [row.slug, row.photo]))} active={city.slug} sizes="(max-width: 767px) 140vw, 100vw" priority phone tall="(orientation: portrait)" />
      <div className="stage-in">
        <div className="stage-head">
          <nav className="crumbs" aria-label="Fil d’Ariane"><Link href="/">Accueil</Link><span><span aria-hidden="true">/</span><span aria-current="page">Villes</span></span></nav>
          <h1>{title}</h1>
          <p>{lead}</p>
        </div>
        <div className="stage-city" onTouchStart={(event) => { touch.current = event.touches[0].clientX; }} onTouchEnd={onTouchEnd}>
          <div key={city.slug} className="stage-name" aria-live="polite">
            <p>{typo(city.tagline)}</p>
            <h2>{city.name}</h2>
          </div>
          <div className="stage-foot">
            {city.rent > 0 && <p className="stage-rent"><strong>{rent.toLocaleString('fr-FR')}&nbsp;€</strong><span>de loyer par mois<br />pour 37&nbsp;m², charges comprises</span></p>}
            <div className="stage-actions">
            <button type="button" className="stage-pick" aria-pressed={mine} onClick={() => { saved.current = true; saveTrip({ city: mine ? undefined : { slug: city.slug, name: city.name } }); }}>
              {mine ? 'Sur ton billet' : 'Choisir cette ville'}
            </button>
            <Link href={`/villes/${city.slug}`} className="stage-go" data-cta="ville" data-cta-location="villes_scene">Découvrir {city.name}</Link>
            </div>
          </div>
        </div>
        <div className="stage-rail" ref={rail} role="group" aria-label="Choisir une ville, du loyer le plus bas au plus élevé" onKeyDown={onKey}>
          {rows.map((row, i) => (
            <button
              key={row.slug} type="button" aria-pressed={i === index} tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') { clearTimeout(hover.current); hover.current = setTimeout(() => setIndex(i), 110); } }}
              onPointerLeave={() => clearTimeout(hover.current)}
            >
              <span>{row.name}</span><small>{row.rent.toLocaleString('fr-FR')}&nbsp;€</small>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
