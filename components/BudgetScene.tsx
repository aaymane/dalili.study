'use client';

import { useState } from 'react';
import Link from 'next/link';
import Photo from './Photo';
import SourceStub from './SourceStub';
import { COST_SOURCE, officialMonth, rangeLabel, type Lodging } from '@/lib/data/cost-of-living';
import { OFFICIAL_RENTS, RENT_SOURCE, cityPhoto, getOfficialRent } from '@/lib/official-rent';

const euros = (value: number, digits = 0) =>
  `${value.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits })}\u00a0€`;

const LODGINGS: { id: Lodging; label: string }[] = [
  { id: 'crous', label: 'Chambre Crous' },
  { id: 'residence', label: 'Résidence privée' },
  { id: 'seul', label: 'Appartement, seul' },
  { id: 'deux', label: 'Appartement, à deux' },
];

interface Props {
  /** Ressources mensuelles exigées pour le visa (lib/data/regulatory-figures.ts). */
  required: number;
  /** Page ville : la ville est fixée, sans photo ni choix. */
  city?: string;
}

/**
 * « Un mois coûte combien ? » : une ville, un logement, le mois poste par poste, face au minimum du visa.
 * Uniquement des montants publiés : Campus France (dépenses) et la Carte des loyers de l'ANIL (appartements).
 */
export default function BudgetScene({ required, city: fixed }: Props) {
  const [name, setName] = useState(fixed ?? 'Lyon');
  const [lodging, setLodging] = useState<Lodging>('crous');
  const rent = getOfficialRent(name);
  if (!rent) return null;

  const { posts, total: [low, high] } = officialMonth(name, lodging);
  const photo = cityPhoto(name);
  const apartment = lodging === 'seul' || lodging === 'deux';
  // L'échelle va jusqu'au plus grand des deux repères, avec un peu d'air à droite.
  const scale = Math.max(high, required) * 1.06;
  const percent = (value: number) => `${(value / scale) * 100}%`;
  const missing = Math.ceil(low - required);
  const state = missing > 0 ? 'short' : high > required ? 'tight' : 'ok';

  return (
    <section id="outils" className={`budget${fixed ? ' budget--city' : ''}`} aria-labelledby="budget-title">
      <h2 id="budget-title" className="scene-title">Un mois {fixed ? `à ${fixed}` : 'en France'}, ça&nbsp;coûte combien&nbsp;?</h2>
      <div className="budget-card">
        {!fixed && (
          <div className="budget-photo">
            <Photo key={name} name={photo} sizes="(max-width: 899px) 100vw, 1700px" />
          </div>
        )}
        <div className="budget-body">
          {!fixed && (
            <label className="budget-city">
              <span className="pass-sr">Ta ville</span>
              <select value={name} onChange={(event) => setName(event.target.value)}>
                {OFFICIAL_RENTS.map((item) => <option key={item.insee}>{item.name}</option>)}
              </select>
            </label>
          )}
          <fieldset className="budget-lodging">
            <legend className="pass-sr">Ton logement</legend>
            {LODGINGS.map((item) => (
              <label key={item.id}>
                <input type="radio" name="budget-lodging" value={item.id} checked={lodging === item.id} onChange={() => setLodging(item.id)} />
                <span>{item.label}</span>
              </label>
            ))}
          </fieldset>

          <p className="budget-total" aria-live="polite">
            <span>Compte, par mois et par personne</span>
            <strong>{low === high ? euros(low) : <>{low.toLocaleString('fr-FR')} à <span className="budget-nowrap">{euros(high)}</span></>}</strong>
          </p>

          <div className="stack" aria-hidden="true">
            <div className="stack-bar">
              {posts.map((post) => <i key={post.id} data-post={post.id} style={{ width: percent(post.range[0]) }} />)}
              {high > low && <i data-post="plus" style={{ width: percent(high - low) }} />}
            </div>
            <b className="stack-visa" style={{ left: percent(required) }}><span>Visa</span></b>
          </div>
          <dl className="stack-list">
            {posts.map((post) => (
              <div key={post.id}>
                <dt><i data-post={post.id} aria-hidden="true" />{post.label}</dt>
                <dd>{rangeLabel(post.range).replace(' €', '\u00a0€')}</dd>
              </div>
            ))}
          </dl>

          <p className="budget-verdict" data-state={state}>
            {state === 'ok' && <><strong>Le minimum du visa couvre ce mois.</strong> Il est de {euros(required, 2)}.</>}
            {state === 'tight' && <><strong>Le minimum du visa peut ne pas suffire.</strong> Il est de {euros(required, 2)}&nbsp;: tout dépend de ton loyer.</>}
            {state === 'short' && <><strong>Le minimum du visa ne suffit pas.</strong> Il est de {euros(required, 2)}&nbsp;: prévois au moins {euros(missing)} de plus par mois.</>}
          </p>

          <details className="budget-how">
            <summary>Comment on calcule</summary>
            <p>
              On additionne les montants publiés par Campus France pour {name === 'Paris' ? 'Paris et l’Île-de-France' : 'les régions'}.{' '}
              {apartment && <>Le loyer vient de l’ANIL&nbsp;: un appartement de {RENT_SOURCE.surface}&nbsp;m², vide, charges comprises{rent.lowArea ? <>, du {rent.lowArea} au {rent.highArea}</> : ''}{lodging === 'deux' && ', divisé par deux'}. </>}
              Téléphone et wifi&nbsp;: repère de 30&nbsp;€, Campus France compte un forfait dès 2&nbsp;€ et Internet de 20 à 50&nbsp;€. Aucune aide n’est comptée. Sorties et frais d’inscription sont à ajouter.
              {name !== 'Paris' && ' Dans les grandes métropoles, les prix sont souvent proches de ceux de Paris.'}
            </p>
          </details>
          <SourceStub url={COST_SOURCE.url} site="Le coût de la vie étudiante, Campus France" date={`Mise à jour ${COST_SOURCE.updated}, relevé le 29 décembre 2026`} />
          {apartment && <SourceStub url={RENT_SOURCE.url} site="Carte des loyers 2025, ANIL" date="À partir des annonces SeLoger et leboncoin" />}
        </div>
      </div>
      <p className="budget-links">
        <Link href="/simulateur" className="scene-link" data-cta="simulateur" data-cta-location={fixed ? 'ville' : 'accueil'}>Faire mon budget complet</Link>
        <Link href="/comparer" className="scene-link" data-cta="comparer" data-cta-location={fixed ? 'ville' : 'accueil'}>Comparer des villes</Link>
      </p>
    </section>
  );
}
