import { photoName } from '@/lib/photo';
import { costFields, rangeLabel } from '@/lib/data/cost-of-living';
import '../voyage.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { UNIVERSITIES } from '@/lib/universities';
import UniversityList from '@/components/universites/UniversityList';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';
import ScrollRegion from '@/components/ScrollRegion';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

export const metadata: Metadata = {
  title: '14 universités françaises pour étudiants étrangers : guide complet 2026',
  description: 'Comparez 14 universités françaises : frais de scolarité hors UE, budget mensuel, logement CROUS, programmes phares. Bordeaux, Sorbonne, Lyon 1, Toulouse 3, Montpellier, Strasbourg, Aix-Marseille, Lille, Nantes, Nice, Rennes, Grenoble, Clermont-Ferrand, Dijon.',
  alternates: { canonical: `${SITE_URL}/universites` },
  openGraph: {
    title: '14 universités françaises pour étudiants étrangers 2026 | Dalili',
    description: 'Guide complet des universités françaises : Bordeaux, Sorbonne, Lyon 1, Toulouse 3, Montpellier, Strasbourg, Aix-Marseille, Lille, Nantes, Nice, Rennes, Grenoble, Clermont, Dijon. Frais, logement, vie étudiante.',
    url: `${SITE_URL}/universites`,
    siteName: 'Dalili', type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Universités', item: `${SITE_URL}/universites` },
  ],
};


const monthly = (city: string) => { const { monthlyBudgetMin, monthlyBudgetMax } = costFields(city); return rangeLabel([monthlyBudgetMin, monthlyBudgetMax]); };

const count = (n: number) => n.toLocaleString('fr-FR');
const percent = (master: { employed18: number } | null) => (master ? `${Math.round(master.employed18)}\u00a0%` : 'Non publié');

const COMPARISON = [
  { slug: 'universite-de-bordeaux',   name: 'Bordeaux',    spec: 'Droit · Sciences · Médecine', budget: monthly('Bordeaux') },
  { slug: 'sorbonne-universite',      name: 'Sorbonne',    spec: 'Lettres · Sciences · Médecine', budget: monthly('Paris') },
  { slug: 'universite-de-nantes',     name: 'Nantes',      spec: 'Droit · Santé · Ingénierie', budget: monthly('Nantes') },
  { slug: 'universite-de-lille',      name: 'Lille',       spec: 'Médecine · Sciences · Droit', budget: monthly('Lille') },
  { slug: 'universite-lyon-1',        name: 'Lyon 1',      spec: 'Santé · Biotech · Informatique', budget: monthly('Lyon') },
  { slug: 'universite-toulouse-3',    name: 'Toulouse 3',  spec: 'Ingénierie · Aéro · Sciences', budget: monthly('Toulouse') },
  { slug: 'universite-de-montpellier',name: 'Montpellier', spec: 'Médecine · Pharmacie · Droit', budget: monthly('Montpellier') },
  { slug: 'universite-de-strasbourg', name: 'Strasbourg',  spec: 'Droit EU · Sciences Po · Chimie', budget: monthly('Strasbourg') },
  { slug: 'aix-marseille-universite', name: 'Aix-Marseille', spec: 'Médecine · Droit · Sciences', budget: monthly('Marseille') },
  { slug: 'universite-cote-azur',      name: 'Nice (UCA)',   spec: 'IA · Maths · Droit international', budget: monthly('Nice') },
  { slug: 'universite-rennes-1',       name: 'Rennes',       spec: 'Cybersécurité · Droit · Médecine', budget: monthly('Rennes') },
  { slug: 'universite-grenoble-alpes', name: 'Grenoble',     spec: 'Physique · Énergie · Ingénierie', budget: monthly('Grenoble') },
  { slug: 'universite-clermont-auvergne', name: 'Clermont',  spec: 'Chimie · Médecine · Michelin', budget: monthly('Clermont-Ferrand') },
  { slug: 'universite-bourgogne',      name: 'Dijon',        spec: 'Droit du vin · Agronomie · Droit', budget: monthly('Dijon') },
];

export default function UniversitesPage() {
  const unis = Object.values(UNIVERSITIES);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="page">
        <UniversityList
          unis={unis.map(({ slug, name, city, region, thumbnail, popularPrograms, students, master }) => {
            const row = COMPARISON.find((item) => item.slug === slug);
            return { slug, name, city, region, photo: photoName(thumbnail), programs: popularPrograms, spec: row?.spec, budget: row?.budget, students: count(students), jobs: percent(master) };
          })}
          table={
            <ScrollRegion label="Comparatif des universités">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-dm-sans)', minWidth: 700 }}>
                <thead>
                  <tr>
                    {['Université', 'Point fort', 'Budget / mois', 'Étudiants', 'En emploi après un master'].map(h => (
                      <th key={h} style={{
                        textAlign: 'left', padding: '12px 16px',
                        fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', fontWeight: 700,
                        color: 'var(--accent)',
                        borderBottom: `1px solid var(--line)`,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((u, i) => (
                    <tr key={u.slug} style={{ background: i % 2 === 0 ? 'var(--panel)' : 'transparent' }}>
                      <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
                        <Link href={`/universites/${u.slug}`} style={{ color: 'var(--ink)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9375rem' }}>
                          {u.name}
                        </Link>
                      </td>
                      <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)', color: 'var(--ink)', fontSize: '0.9375rem' }}>{u.spec}</td>
                      <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)', color: 'var(--ink)', fontSize: '0.9375rem', whiteSpace: 'nowrap' }}>{u.budget}</td>
                      <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)', color: 'var(--ink)', fontSize: '0.9375rem' }}>{count(UNIVERSITIES[u.slug].students)}</td>
                      <td style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)', color: 'var(--accent)', fontSize: '0.9375rem', fontWeight: 600 }}>{percent(UNIVERSITIES[u.slug].master)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
          }
        >
          <p style={{ marginTop: 48, textAlign: 'center', fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '0.9375rem', color: 'var(--ink)' }}>
            Pour aller plus loin : <Link href="/blog" style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}>consulter tous les guides</Link>
          </p>
        </UniversityList>
      </main>
    </>
  );
}
