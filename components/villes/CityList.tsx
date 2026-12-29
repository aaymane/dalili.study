'use client';

import { useState } from 'react';
import Link from 'next/link';
import SourceStub from '../SourceStub';
import { OFFICIAL_RENTS, RENT_SOURCE, getOfficialRent, monthlyRent } from '@/lib/official-rent';

interface CityRow { slug: string; name: string; tagline: string }

const MAX = Math.max(...OFFICIAL_RENTS.map((rent) => monthlyRent(rent)));

/** Toutes les villes sur la même échelle de loyer : l'écart se lit d'un coup d'œil. */
export default function CityList({ cities }: { cities: CityRow[] }) {
  const [byRent, setByRent] = useState(true);
  const rows = cities
    .map((city) => ({ ...city, rent: getOfficialRent(city.name) }))
    .sort((a, b) => (byRent && a.rent && b.rent ? a.rent.low - b.rent.low : a.name.localeCompare(b.name, 'fr')));

  return (
    <section aria-labelledby="loyers">
      <div className="scale-head">
        <h2 id="loyers" className="big-h2">Le même appartement, ville par ville</h2>
        <div className="switch" role="group" aria-label="Classer les villes">
          <button type="button" aria-pressed={byRent} onClick={() => setByRent(true)}>Loyer</button>
          <button type="button" aria-pressed={!byRent} onClick={() => setByRent(false)}>De A à Z</button>
        </div>
      </div>
      <ol className="scale">
        {rows.map((city) => (
          <li key={city.slug}>
            <Link href={`/villes/${city.slug}`}>
              <b>{city.name}</b>
              <span className="scale-bar" aria-hidden="true">{city.rent && <i style={{ transform: `scaleX(${monthlyRent(city.rent) / MAX})` }} />}</span>
              {city.rent && <strong>{monthlyRent(city.rent).toLocaleString('fr-FR')}&nbsp;€</strong>}
              <small>{city.tagline.replace(/'/g, '’').replace(/ — /g, ', ')}</small>
            </Link>
          </li>
        ))}
      </ol>
      <p className="page-text">
        Loyer mensuel d’un appartement de {RENT_SOURCE.surface}&nbsp;m² loué vide, charges comprises. À Paris, Lyon et Marseille, dans l’arrondissement où le m² est le moins cher.
        Une chambre, une colocation ou une résidence Crous coûtent moins.
      </p>
      <SourceStub url={RENT_SOURCE.url} site="Carte des loyers 2025, ANIL" date="À partir des annonces SeLoger et leboncoin" />
      <p className="page-fine">Les photos du site sont des images d’illustration.</p>
    </section>
  );
}
