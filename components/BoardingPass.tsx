'use client';

import { useState } from 'react';
import Link from 'next/link';
import OpenAssistantButton from './OpenAssistantButton';
import { formatDateFr } from '@/lib/data/format-date';
import type { HomeDeadline } from '@/lib/home-deadlines';

interface Props {
  deadlines: HomeDeadline[];
  /** Ex. « rentrée de septembre 2027 ». */
  rentreeLabel: string;
  /** Dernier relevé des dates officielles (AAAA-MM-JJ). */
  verifiedAt: string;
}

/** Jours entre aujourd'hui (heure du visiteur) et une date ISO ; négatif si elle est passée. */
function daysUntil(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const now = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

/** Lettres qui basculent une à une, comme sur un tableau d'aéroport. */
function Flap({ text }: { text: string }) {
  return (
    <span className="pass-flap" aria-hidden="true">
      {Array.from(text).map((char, i) => (
        <span key={`${i}-${char}-${text}`} style={{ animationDelay: `${Math.min(i, 12) * 28}ms` }}>
          {char === ' ' ? '\u00a0' : char}
        </span>
      ))}
    </span>
  );
}

function summary(country: HomeDeadline) {
  const levels = [
    { name: 'Licence 1', date: country.licence1 },
    { name: 'Master et autres niveaux', date: country.others },
  ].map((level) => ({ ...level, days: level.date ? daysUntil(level.date) : undefined }));
  const next = levels
    .filter((level) => level.days !== undefined && level.days >= 0)
    .sort((a, b) => a.days! - b.days!)[0];
  const sameDate = country.licence1 !== undefined && country.licence1 === country.others;
  if (next) {
    return {
      levels,
      count: next.days === 0 ? 'Jour J' : `J-${next.days}`,
      caption: `${sameDate ? 'Dernier jour pour déposer ton dossier' : `Dernier jour, ${next.name}`} : ${formatDateFr(next.date!)}`,
    };
  }
  return country.licence1 || country.others
    ? { levels, count: 'Clos', caption: 'Les dates de cette rentrée sont passées. Prépare la suivante dès maintenant.' }
    : { levels, count: 'Bientôt', caption: 'Campus France n’a pas encore publié ces dates.' };
}

/** Premier écran de l'accueil : le pays choisi remplit le billet avec sa vraie date limite. */
export default function BoardingPass({ deadlines, rentreeLabel, verifiedAt }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const country = deadlines.find((item) => item.key === selected);
  const info = country ? summary(country) : null;

  return (
    <div className="hero-grid">
      <div className="hero-lead">
        <h1 className="hero-title">Ton guide pour étudier en France</h1>
        <p className="hero-text">
          Campus France, visa, logement, budget. Choisis ton pays, on te donne ta date limite et la suite.
        </p>
        <div className="hero-countries" role="group" aria-label="Ton pays">
          {deadlines.map((item) => (
            <button
              key={item.key}
              type="button"
              className="hero-country"
              aria-pressed={item.key === selected}
              onClick={() => setSelected(item.key)}
              data-cta="billet_pays"
              data-cta-location={`hero_${item.key}`}
            >
              <span aria-hidden="true">{item.emoji}</span>
              {item.label}
            </button>
          ))}
          <Link href="/calendrier" className="hero-country" data-cta="calendrier" data-cta-location="hero_autre">
            <span aria-hidden="true">🌍</span>
            Autre pays
          </Link>
        </div>
      </div>

      <div className="pass" data-filled={country ? 'true' : 'false'}>
        <div className="pass-main">
          <div className="pass-route">
            <span className="pass-city">
              <small>Départ</small>
              <span className="pass-sr">{country?.label ?? 'à choisir'}</span>
              <Flap text={country?.label ?? 'Ton pays'} />
            </span>
            <svg className="pass-plane" viewBox="0 0 24 24" aria-hidden="true" key={selected ?? 'none'}>
              <path fill="currentColor" d="M22 12c0-.8-.7-1.5-1.5-1.5H15L10 2H8l2.5 8.5H5L3.5 8.5H2L3 12l-1 3.5h1.5L5 13.5h5.5L8 22h2l5-8.5h5.5c.8 0 1.5-.7 1.5-1.5Z" />
            </svg>
            <span className="pass-city pass-city--to">
              <small>Arrivée</small>
              <span>France</span>
            </span>
          </div>

          <div className="pass-count" aria-live="polite">
            <strong>
              <span className="pass-sr">{info?.count ?? ''}</span>
              <Flap text={info?.count ?? 'J-?'} />
            </strong>
            <p>{info?.caption ?? 'Choisis ton pays : ta date limite s’affiche ici.'}</p>
          </div>

          <dl className="pass-levels">
            {(info?.levels ?? [{ name: 'Licence 1', date: undefined, days: undefined }, { name: 'Master et autres niveaux', date: undefined, days: undefined }]).map((level) => (
              <div key={level.name}>
                <dt>{level.name}</dt>
                <dd>
                  {level.date ? formatDateFr(level.date) : country ? 'Non publiée' : 'à voir'}
                  {level.days !== undefined && level.days < 0 && <em> (passée)</em>}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="pass-stub">
          {country ? (
            <>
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
                <Link href={country.guideHref} className="pass-cta pass-cta--main" data-cta="billet_guide" data-cta-location={`hero_${country.key}`}>
                  Mon guide<span className="pass-sr"> {country.label}</span>
                </Link>
                <Link href="/calendrier" className="pass-cta" data-cta="calendrier" data-cta-location="hero">
                  Mon calendrier
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="pass-source">Dates relevées sur les sites officiels de Campus France, le {formatDateFr(verifiedAt)}.</p>
              <div className="pass-actions">
                <OpenAssistantButton className="pass-cta" ctaLocation="hero">Poser ma question</OpenAssistantButton>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
