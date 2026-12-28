import Link from 'next/link';
import { REGULATORY_FIGURES, formatTierValue, getTierAt } from '@/lib/data/regulatory-figures';
import { formatDateFr } from '@/lib/data/format-date';

interface TrustSectionProps {
  /** Pays dont les dates Campus France sont publiées et relevées. */
  calendarCountries: number;
  /** Date (AAAA-MM-JJ) du dernier relevé du calendrier Campus France. */
  calendarVerifiedAt: string;
}

interface Proof {
  value: string;
  fact: string;
  href: string;
  linkLabel: string;
  source: string;
  sourceUrl: string;
  verifiedAt: string;
}

/**
 * Accueil : ce que Dalili peut prouver. Chaque ligne associe un chiffre, sa source officielle et la
 * date à laquelle on l'a relue. Remplace d'anciens témoignages qui n'étaient pas réels : ne jamais
 * ajouter ici un avis, un prénom ou un nombre d'utilisateurs sans preuve.
 */
export default function TrustSection({ calendarCountries, calendarVerifiedAt }: TrustSectionProps) {
  const proofs: Proof[] = [
    {
      value: formatTierValue(getTierAt(REGULATORY_FIGURES.compteBloqueMensuel)).replace('/mois', ''),
      fact: 'par mois à justifier pour ton visa étudiant',
      href: '/blog/compte-bloque-visa-etudiant-france-guide',
      linkLabel: 'Comment les justifier',
      source: 'Service Public',
      sourceUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2231',
      verifiedAt: '2026-12-27',
    },
    {
      value: formatTierValue(getTierAt(REGULATORY_FIGURES.heuresTravailEtudiant)).replace('h/an', 'h'),
      fact: 'de travail par an au maximum, hors étudiants algériens',
      href: '/blog/travailler-en-france-etudiant-etranger',
      linkLabel: 'Les règles du travail étudiant',
      source: 'Service Public',
      sourceUrl: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2713',
      verifiedAt: '2026-12-27',
    },
    {
      value: `${calendarCountries} pays`,
      fact: 'dont on suit les dates limites Campus France',
      href: '/calendrier',
      linkLabel: 'Voir la date de ton pays',
      source: 'Campus France',
      sourceUrl: 'https://www.campusfrance.org/fr',
      verifiedAt: calendarVerifiedAt,
    },
  ];

  return (
    <section className="proofs" aria-labelledby="proofs-title">
      <div className="proofs__inner">
        <div className="proofs__intro">
          <h2 id="proofs-title" className="proofs__title">On te montre la source.</h2>
          <p className="proofs__lead">
            Une mauvaise date ou un mauvais montant peut te coûter une année. Alors on lit les sites
            officiels, on note la date, et tu peux vérifier toi-même.
          </p>
        </div>

        <ul className="proofs__list">
          {proofs.map((proof) => (
            <li key={proof.href} className="proofs__row">
              <p className="proofs__fact">
                <strong className="proofs__value">{proof.value}</strong>
                <span>{proof.fact}</span>
              </p>
              <Link href={proof.href} className="proofs__link">{proof.linkLabel}</Link>
              <p className="proofs__source">
                <a href={proof.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {proof.source}
                  <span className="proofs__sr"> (site officiel, nouvel onglet)</span>
                </a>
                <span>Relu le <time dateTime={proof.verifiedAt}>{formatDateFr(proof.verifiedAt)}</time></span>
              </p>
            </li>
          ))}
        </ul>

        <p className="proofs__note">
          Quand une information officielle n’est pas publiée, on l’écrit au lieu de deviner. Tu as vu une
          erreur ? Écris à <a href="mailto:bonjour@dalili.study">bonjour@dalili.study</a>. Dalili est
          gratuit. Certains liens sont affiliés, et on te le dit toujours.
        </p>
      </div>
    </section>
  );
}
