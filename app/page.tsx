import type { Metadata } from 'next';
import ClientHomePage from '@/components/ClientHomePage';
import { FAQ_ITEMS } from '@/lib/faq-data';
import { getAllPosts } from '@/lib/blog';
import { getSiteStats } from '@/lib/data/site-stats';
import { getHomeDeadlines } from '@/lib/home-deadlines';
import { DEFAULT_OPEN_GRAPH } from '@/lib/seo';
import { CAMPAIGN_2027 } from '@/lib/data/campus-france-calendar';

// Self-referencing canonical with trailing slash — GSC was reporting
// "Duplicate, Google chose different canonical" partly because the root
// layout's canonical resolved to "https://dalili.study" (no trailing slash),
// which doesn't match the actual served root URL.
export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
  openGraph: { ...DEFAULT_OPEN_GRAPH, url: '/' },
};

// Rendered server-side → appears in initial HTML → Google indexes it immediately
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
};

// WebSite et Organization sont déclarés une seule fois dans app/layout.tsx (lib/seo.ts).
// L'ancienne SearchAction pointait vers /blog?q=, qui n'est pas géré (et Google a retiré
// la « sitelinks search box » en 2024) : supprimée.

export default function Home() {
  const { guidesCount, universitesCount, villesCount } = getSiteStats();
  // getAllPosts() is sorted newest-first (see lib/blog.ts) — posts[0] is the latest update.
  const latestPost = getAllPosts()[0];
  const guidesUpdatedLabel = latestPost
    ? new Date(latestPost.updatedDate ?? latestPost.date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : undefined;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <ClientHomePage
        guidesCount={guidesCount}
        universitesCount={universitesCount}
        villesCount={villesCount}
        guidesUpdatedLabel={guidesUpdatedLabel}
        calendarCountries={CAMPAIGN_2027.countries.filter((country) => country.published).length}
        calendarVerifiedAt={CAMPAIGN_2027.verifiedAt}
        deadlines={getHomeDeadlines()}
        rentreeLabel={CAMPAIGN_2027.rentreeLabel}
      />
    </>
  );
}
