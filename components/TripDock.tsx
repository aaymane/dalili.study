'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Flag from './Flag';
import Flap from './Flap';
import { summary } from '@/lib/deadline';
import type { HomeDeadline } from '@/lib/home-deadlines';
import { clearTrip, useTrip } from '@/lib/trip';

interface Cell { id: string; label: string; empty: string; href: string; value?: string; icon?: ReactNode }

/**
 * Le billet qui suit l'étudiant : pays, ville, université, budget. Il apparaît au premier choix.
 * Une case remplie rouvre son outil, une case vide dit quoi faire ensuite.
 */
export default function TripDock({ deadlines }: { deadlines: HomeDeadline[] }) {
  const trip = useTrip();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const box = useRef<HTMLElement>(null);

  /** L'accueil montre déjà le grand billet : celui-ci attend qu'on l'ait dépassé. */
  const doubled = useCallback(() => pathname === '/' && window.scrollY < window.innerHeight, [pathname]);

  /** Le pied de page a la même couleur que le billet : posé dessus, il en cachait les titres. */
  const atFoot = () => (document.querySelector('.foot')?.getBoundingClientRect().top ?? Infinity) < window.innerHeight;

  useEffect(() => { setOpen(false); setAway(doubled()); }, [doubled]);
  // On lit : le billet s'efface. On remonte : il revient.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 12) return;
      setAway(doubled() || atFoot() || (y > last && y > 240));
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [doubled]);
  // Un nouveau choix ramène le billet à l'écran, pour qu'on le voie s'imprimer.
  useEffect(() => { setAway(doubled()); }, [trip, doubled]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    const onDown = (event: PointerEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [open]);

  const country = deadlines.find((item) => item.key === trip.country);
  const cells: Cell[] = [
    { id: 'pays', label: 'Départ', empty: 'Ton pays', href: '/calendrier', value: country?.label ?? (trip.country === 'autre' ? 'Autre pays' : undefined), icon: trip.country && <Flag country={trip.country} /> },
    { id: 'ville', label: 'Ville', empty: 'Choisis ta ville', href: '/villes', value: trip.city?.name },
    { id: 'universite', label: 'Université', empty: 'Trouve ta fac', href: '/universites', value: trip.uni?.name.replace(/^Université (de )?/, '') },
    { id: 'budget', label: 'Par mois, estimé', empty: 'Calcule ton budget', href: '/simulateur', value: trip.budget ? `${trip.budget.toLocaleString('fr-FR')}\u00a0€` : undefined },
  ];
  const filled = cells.filter((cell) => cell.value).length;
  // La page partenaires s'adresse aux organismes : le billet de l'étudiant n'y a pas sa place.
  if (filled === 0 || pathname === '/partenaires') return null;
  const next = cells.find((cell) => !cell.value);
  const deadline = country && summary(country);

  return (
    <aside ref={box} className="billet" data-open={open} data-away={away && !open} aria-label="Ton billet">
      <button type="button" className="billet-toggle" aria-expanded={open} aria-controls="billet-cells" onClick={() => setOpen((now) => !now)}>
        <span className="billet-steps" aria-hidden="true">{cells.map((cell) => <i key={cell.id} data-on={Boolean(cell.value)} />)}</span>
        <span><b>Ton billet</b><small>{next ? next.empty : 'Il est complet'}</small></span>
        {deadline && <strong>{deadline.count}</strong>}
      </button>
      <div id="billet-cells" className="billet-cells">
        {cells.map((cell) => (
          <Link key={cell.id} href={cell.href} data-on={Boolean(cell.value)} data-next={cell === next} aria-current={pathname === cell.href ? 'page' : undefined} data-cta={`billet_${cell.id}`} data-cta-location="billet">
            <small>{cell.label}</small>
            <span className="billet-value">{cell.icon}{cell.value
              ? <><span className="pass-sr">{cell.value}</span>{cell.value.length < 15 ? <Flap text={cell.value} /> : <span className="billet-long" aria-hidden="true">{cell.value}</span>}</>
              : cell.empty}</span>
          </Link>
        ))}
        <div className="billet-stub">
          {deadline ? <Link href="/calendrier" title={deadline.caption}><small>Date limite</small><strong>{deadline.count}</strong></Link> : <span><small>Date limite</small>selon ton pays</span>}
          <button type="button" onClick={clearTrip}>Effacer</button>
        </div>
      </div>
    </aside>
  );
}
