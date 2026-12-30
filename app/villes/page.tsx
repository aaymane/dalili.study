import CityStage from '@/components/villes/CityStage';
import { photoName } from '@/lib/photo';
import '../voyage.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CITIES } from '@/lib/cities';
import CityList from '@/components/villes/CityList';
import { existingPublicAsset } from '@/lib/public-assets';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';
const VILLES_COUNT = Object.keys(CITIES).length;

export const metadata: Metadata = {
  title: `${VILLES_COUNT} villes universitaires en France pour étudiants étrangers 2026`,
  description: `Comparez ${VILLES_COUNT} villes universitaires françaises : Paris, Lyon, Bordeaux, Toulouse, Nice, Rennes, Grenoble, Clermont-Ferrand, Dijon et plus. Coût de la vie, logement, budget mensuel et avis honnêtes.`,
  alternates: { canonical: `${SITE_URL}/villes` },
  openGraph: {
    title: `${VILLES_COUNT} villes universitaires en France pour étudiants étrangers | Dalili`,
    description: 'Paris, Lyon, Bordeaux, Toulouse, Nice, Rennes, Grenoble, Clermont-Ferrand, Dijon — comparez toutes les villes avant de choisir.',
    url: `${SITE_URL}/villes`, siteName: 'Dalili', type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Villes', item: `${SITE_URL}/villes` },
  ],
};


export default function VillesPage() {
  // Vignette vidée si la photo n'existe pas dans /public (la carte affiche alors un fond neutre).
  const cities = Object.values(CITIES).map(c => ({ ...c, thumbnail: existingPublicAsset(c.thumbnail) ?? '' }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="page">
        <CityStage
          title={<>Où étudier en France&nbsp;?</>}
          lead={<>Touche une ville&nbsp;: tu la vois, avec son loyer.</>}
          cities={cities.map(({ slug, name, tagline, thumbnail }) => ({ slug, name, tagline, photo: thumbnail ? photoName(thumbnail) : undefined }))}
        />
        <div className="day">
        <div className="day-inner">


          <CityList cities={cities.map(({ slug, name, tagline }) => ({ slug, name, tagline }))} />

          <p style={{ marginTop: 48, textAlign: 'center', fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '0.9375rem', color: 'var(--ink)' }}>
            Pour aller plus loin : <Link href="/blog" style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}>consulter tous les guides</Link>
          </p>
        </div>
        </div>
      </main>
    </>
  );
}
