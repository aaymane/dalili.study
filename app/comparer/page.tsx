import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CITY_SCORES } from '@/lib/comparer-scores';
import { CITIES } from '@/lib/cities';
import { DEFAULT_OG_IMAGE, organizationRef, faqPageJsonLd, type FaqItem } from '@/lib/seo';
import ToolFaq from '@/components/ToolFaq';

import ComparateurVilles from '@/components/ComparateurVilles';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';
const VILLES_COUNT = Object.keys(CITY_SCORES).length;

export const metadata: Metadata = {
  title: 'Comparer les villes étudiantes en France : outil comparatif 2026',
  description:
    'Compare Bordeaux, Lyon, Paris, Toulouse, Marseille... Budget, universités, communauté maghrébine, emploi — tous les critères pour choisir ta ville d\'études en France.',
  alternates: { canonical: `${SITE_URL}/comparer` },
  openGraph: {
    title: 'Comparer les villes étudiantes en France : outil comparatif 2026 | Dalili',
    description:
      'Outil interactif : compare 2 ou 3 villes selon le budget, les universités, l\'emploi, la communauté et la qualité de vie. Recommandation personnalisée.',
    url: `${SITE_URL}/comparer`,
    siteName: 'Dalili',
    type: 'website',
    images: [{ ...DEFAULT_OG_IMAGE, alt: 'Comparateur villes étudiantes France 2026 — Dalili' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Comparer les villes étudiantes en France 2026 | Dalili',
    description: `Compare ${VILLES_COUNT} villes françaises sur le budget, l'emploi, la communauté et la qualité de vie. Recommandation automatique.`,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

// Seules les villes notées par le comparateur (Caen a un guide mais pas encore de scores).
const CITY_LIST = Object.values(CITIES).filter(c => c.slug in CITY_SCORES).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
const BY_BUDGET = [...CITY_LIST].sort((a, b) => a.monthlyBudgetMax - b.monthlyBudgetMax);
const budget = (c: (typeof CITY_LIST)[number]) => `${c.name} (${c.monthlyBudgetMin}-${c.monthlyBudgetMax} €/mois)`;
const PARIS = CITIES['etudier-a-paris'];

const FAQ: FaqItem[] = [
  {
    question: 'Quelle est la ville universitaire la moins chère en France ?',
    // Généré depuis lib/cities.ts : mêmes fourchettes que le comparateur et les guides villes.
    answer:
      `D’après les montants de Campus France (mars 2026) et la Carte des loyers 2025 de l’ANIL (un mois sans aide, de la chambre Crous à l’appartement seul, hors frais de scolarité), ` +
      `les villes les moins chères sont ${BY_BUDGET.slice(0, 3).map(budget).join(', ')}. ` +
      (PARIS ? `Paris est la plus chère : ${PARIS.monthlyBudgetMin}-${PARIS.monthlyBudgetMax} €/mois. ` : '') +
      'Ce sont des montants indicatifs : vérifie le loyer exact de ta résidence et le tarif de ton réseau de transport.',
  },
  {
    question: 'Quelle ville française a la plus grande communauté maghrébine pour les étudiants étrangers ?',
    answer:
      'Marseille possède la plus grande communauté maghrébine de France — pour un étudiant marocain, algérien ou tunisien, l\'intégration y est la plus naturelle. Toulouse (quartiers très accueillants), Paris (18e, 19e, 20e arrondissements) et Montpellier sont également de très bonnes options avec des communautés bien établies.',
  },
  {
    question: 'Quelle ville choisir pour l\'ingénierie et les stages ?',
    answer:
      'Toulouse est la capitale mondiale de l\'aéronautique (Airbus, Thales, ATR, Safran). Grenoble est idéale pour la tech et l\'énergie (CEA, STMicroelectronics, Schneider Electric). Lyon offre un bassin d\'emploi très diversifié (pharma, banque, multinationales). Paris reste incontournable pour la finance et le conseil.',
  },
];

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Comparer les villes', item: `${SITE_URL}/comparer` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Comparateur villes étudiantes France 2026 — Dalili',
    applicationCategory: 'EducationApplication',
    operatingSystem: 'All',
    description:
      'Outil interactif pour comparer 2 ou 3 villes étudiantes françaises selon le budget, les universités présentes, les opportunités d\'emploi, la qualité de vie, les transports et la communauté maghrébine et africaine.',
    url: `${SITE_URL}/comparer`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    author: organizationRef,
    dateModified: '2026-06-23',
    inLanguage: 'fr',
  },
  faqPageJsonLd(FAQ),
];

export default function ComparerPage() {
  return (
    <>
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Comparer les villes' }]}
          title={<>Compare les villes étudiantes<br />en France</>}
          lead={<>Prends deux ou trois villes et regarde ce qui change&nbsp;: budget, universités, emploi, qualité de vie.</>}
          note={<>{VILLES_COUNT} villes · 5 critères · Données 2025-2026 · Gratuit</>}
        />
        <div className="day">
        <div className="day-inner">


          {/* Tool */}
          <ComparateurVilles />

          {/* Contenu rendu côté serveur (le comparateur est chargé côté client) : GRO-009, 02/12/2026 */}
          <section aria-labelledby="villes-comparees" style={{ marginTop: 72 }}>
            <h2 id="villes-comparees" className="page-h2">
              Les {CITY_LIST.length} villes étudiantes du comparateur
            </h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', lineHeight: 1.7, color: 'var(--ink-soft)', margin: '0 0 20px' }}>
              Chaque ville a son guide complet : coût de la vie, logement CROUS et quartiers, transports, universités, avantages et inconvénients.
            </p>
            <ul className="lines lines--two">
              {CITY_LIST.map(city => (
                <li key={city.slug}><Link href={`/villes/${city.slug}`} data-cta="guide_ville" data-cta-location="comparer_villes"><span>Étudier à {city.name}</span></Link></li>
              ))}
            </ul>
          </section>

          <ToolFaq id="faq-comparer" title="Questions fréquentes sur les villes étudiantes" items={FAQ} />

          {/* Cross-links */}
          <nav className="next-list" aria-label="Pour continuer">
            <p className="next-list-title">Pour continuer</p>
            <ul>
              {[
                { title: 'Simulateur budget',        desc: 'Calcule ton budget mensuel exact selon ta ville, ton logement et ta bourse.',        href: '/simulateur',   label: 'Calculer mon budget →' },
                { title: 'Calendrier Campus France',  desc: 'Génère ton planning mois par mois pour préparer ton dossier et ton arrivée.',        href: '/calendrier',   label: 'Voir mon calendrier →' },
                { title: 'Toutes les villes',         desc: `Explore nos guides complets pour les ${VILLES_COUNT} villes étudiantes couvertes par Dalili.`,    href: '/villes',       label: 'Explorer les villes →' },
              ].map(item => (
                <li key={item.href}><Link href={item.href} data-cta={item.href.replace(/^\//, '')} data-cta-location="comparer_related">{item.title}<small>{item.desc}</small></Link></li>
              ))}
            </ul>
          </nav>

        </div>
        </div>
      </main>
    </>
  );
}
