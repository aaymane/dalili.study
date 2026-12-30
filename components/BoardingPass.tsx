'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import Flag from './Flag';
import Flap from './Flap';
import { summary } from '@/lib/deadline';
import { formatDateFr } from '@/lib/data/format-date';
import type { HomeDeadline } from '@/lib/home-deadlines';

interface Props {
  deadlines: HomeDeadline[];
  /** Ex. « rentrée de septembre 2027 ». */
  rentreeLabel: string;
  /** Dernier relevé des dates officielles (AAAA-MM-JJ). */
  verifiedAt: string;
  selected: string | null;
  onSelect: (key: string) => void;
}

interface PassProps {
  country: HomeDeadline;
  rentreeLabel: string;
  verifiedAt: string;
  /** Page du pays : le bouton « Mon guide » mènerait à la page déjà ouverte. */
  onGuide?: boolean;
}

/** Le billet seul : accueil et pages pays. */
export function Pass({ country, rentreeLabel, verifiedAt, onGuide = false }: PassProps) {
  // Le compte à rebours dépend du jour du visiteur : calculé après l'affichage sur les pages préparées à l'avance.
  const [today, setToday] = useState(false);
  useEffect(() => setToday(true), []);
  const full = summary(country);
  const info = today ? full : { ...full, flown: 0, count: '···', caption: 'Ta date limite officielle' };
  const open = country.licence1 || country.others;

  return (
    <div className="pass">
      <div className="pass-main">
        <div className="pass-route">
          <span className="pass-city">
            <small>Départ</small>
            <span className="pass-sr">{country.label}</span>
            <Flap text={country.label} />
          </span>
          <span className="pass-track" data-dated={info.dated} style={{ '--flown': info.flown } as CSSProperties} aria-hidden="true" key={country.key}>
            <svg className="pass-plane" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22 12c0-.8-.7-1.5-1.5-1.5H15L10 2H8l2.5 8.5H5L3.5 8.5H2L3 12l-1 3.5h1.5L5 13.5h5.5L8 22h2l5-8.5h5.5c.8 0 1.5-.7 1.5-1.5Z" />
            </svg>
          </span>
          <span className="pass-city pass-city--to">
            <small>Arrivée</small>
            <span>France</span>
          </span>
        </div>

        <div className="pass-count" aria-live="polite">
          <strong>
            <span className="pass-sr">{info.count}</span>
            <Flap text={info.count} />
          </strong>
          <p>{info.caption}{open && info.flown < 1 && <small>Dossiers ouverts depuis le {formatDateFr(country.opening)}</small>}</p>
        </div>

        <dl className="pass-levels">
          {info.levels.map((level) => (
            <div key={level.name}>
              <dt>{level.name}</dt>
              <dd>
                {level.date ? formatDateFr(level.date) : 'Non publiée'}
                {level.days !== undefined && level.days < 0 && <em> (passée)</em>}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="pass-stub">
            <p className="pass-source">
              {country.toConfirm && <b>Date à confirmer : le bureau en affiche encore une plus ancienne. </b>}
              {rentreeLabel.charAt(0).toUpperCase() + rentreeLabel.slice(1)}, formations connectées à Études en France. Relevé le {formatDateFr(verifiedAt)} :{' '}
              {country.sources.map((source, i) => (
                <span key={source.url}>
                  {i > 0 && ', '}
                  <a href={source.url} target="_blank" rel="noopener noreferrer" title={source.label}>
                    {i === 0 ? 'source officielle' : 'autre source'}
                  </a>
                </span>
              ))}
            </p>
            <div className="pass-actions">
              {!onGuide && (
                <Link href={country.guideHref} className="pass-cta pass-cta--main" data-cta="billet_guide" data-cta-location={`hero_${country.key}`}>
                  Mon guide<span className="pass-sr"> {country.label}</span>
                </Link>
              )}
              <Link href="/calendrier" className={`pass-cta${onGuide ? ' pass-cta--main' : ''}`} data-cta="calendrier" data-cta-location={onGuide ? 'pays' : 'hero'}>
                Mon calendrier
              </Link>
            </div>
      </div>
    </div>
  );
}

/** Premier écran de l'accueil : ton pays, et le billet donne ta vraie date limite. */
export default function BoardingPass({ deadlines, rentreeLabel, verifiedAt, selected, onSelect }: Props) {
  // Avant tout choix, le billet montre un vrai exemple plutôt que des cases vides.
  const country = deadlines.find((item) => item.key === (selected ?? 'maroc')) ?? deadlines[0];

  return (
    <div className="hero">
      <div className="hero-lead">
        <h1 className="hero-title">Ton guide pour étudier en&nbsp;France</h1>
        <p className="hero-text">Choisis ton pays : ton billet affiche ta date limite, et l’avion avance vers elle chaque jour.</p>
        <div className="hero-globe" data-globe aria-hidden="true" />
        <div className="hero-countries" role="group" aria-label="Ton pays">
          {deadlines.map((item) => (
            <button
              key={item.key}
              type="button"
              className="hero-country"
              aria-pressed={item.key === country.key}
              onClick={() => onSelect(item.key)}
              data-cta="billet_pays"
              data-cta-location={`hero_${item.key}`}
            >
              <Flag country={item.key} />
              {item.label}
            </button>
          ))}
          <Link href="/calendrier" className="hero-country" data-cta="calendrier" data-cta-location="hero_autre">
            <Flag country="autre" />
            Autre pays
          </Link>
        </div>
      </div>
      <div className="hero-side">
        <div className="hero-globe" data-globe aria-hidden="true" />
        <Pass country={country} rentreeLabel={rentreeLabel} verifiedAt={verifiedAt} />
      </div>
    </div>
  );
}
