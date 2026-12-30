'use client';

import Link from 'next/link';
import type { HomeDeadline } from '@/lib/home-deadlines';
import type { HomeStep } from '@/lib/home-journey';

interface Props {
  steps: HomeStep[];
  countries: HomeDeadline[];
  selected: string | null;
  guidesCount: number;
}

/**
 * « Ton trajet » : une ligne par étape, toute la ligne mène au guide. L'avion descend avec le défilement
 * (position: sticky, sans JavaScript, donc réversible et fluide) ; les guides suivent le pays choisi en haut.
 */
export default function JourneyRoute({ steps, countries, selected, guidesCount }: Props) {
  const country = countries.find((item) => item.key === selected);

  return (
    <section className="route" aria-labelledby="route-title">
      <header className="route-head">
        <h2 id="route-title" className="scene-title">Ton trajet, dans l’ordre</h2>
        <p>Touche une étape, son guide s’ouvre. Les délais sont nos repères&nbsp;: seules les dates de ton billet sont officielles.</p>
        <Link href="/blog" className="scene-link">Voir les {guidesCount}&nbsp;guides</Link>
      </header>

      <div className="route-body">
        <div className="route-line" aria-hidden="true">
          <span className="route-plane">
            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M22 12c0-.8-.7-1.5-1.5-1.5H15L10 2H8l2.5 8.5H5L3.5 8.5H2L3 12l-1 3.5h1.5L5 13.5h5.5L8 22h2l5-8.5h5.5c.8 0 1.5-.7 1.5-1.5Z" /></svg>
          </span>
        </div>
        <ol className="route-steps">
          {steps.map((step) => {
            const link = (selected && step.links[selected]) || step.links.default;
            return (
              <li key={step.id}>
                <Link href={link.href} data-cta="trajet" data-cta-location={`trajet_${step.id}`}>
                  <span className="route-when">{step.when}</span>
                  <span className="route-what">
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    {link.specific && country && <b>Guide {country.label}</b>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
