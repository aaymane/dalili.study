import type { Metadata } from 'next';
import ClientHomePage from '@/components/ClientHomePage';
import { FAQ_ITEMS } from '@/lib/faq-data';
import { getSiteStats } from '@/lib/data/site-stats';
import { getHomeDeadlines } from '@/lib/home-deadlines';
import { getHomeJourney } from '@/lib/home-journey';
import { REGULATORY_FIGURES, getTierAt } from '@/lib/data/regulatory-figures';
import { DEFAULT_OPEN_GRAPH } from '@/lib/seo';
import { CRAFT, EARTH } from '@/lib/craft';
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
  mainEntity: FAQ_ITEMS.map(({ q, short, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: `${short} ${a}` },
  })),
};

// WebSite et Organization sont déclarés une seule fois dans app/layout.tsx (lib/seo.ts).
// L'ancienne SearchAction pointait vers /blog?q=, qui n'est pas géré (et Google a retiré
// la « sitelinks search box » en 2024) : supprimée.

export default function Home() {
  const { guidesCount } = getSiteStats();
  const deadlines = getHomeDeadlines();

  return (
    <>
      {/* La Terre se dessine dès que le code démarre : ses images arrivent en même temps que lui, pas après. */}
      {[true, false].flatMap((small) => EARTH(small).map((href) => (
        <link key={href} rel="preload" as="image" href={href} media={small ? '(max-width: 899.98px)' : '(min-width: 900px)'} fetchPriority="high" />
      )))}
      <link rel="preload" as="image" href={CRAFT.droite} fetchPriority="high" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <ClientHomePage
        guidesCount={guidesCount}
        calendarVerifiedAt={CAMPAIGN_2027.verifiedAt}
        deadlines={deadlines}
        steps={getHomeJourney(deadlines.map((country) => country.key))}
        requiredMonthly={getTierAt(REGULATORY_FIGURES.compteBloqueMensuel).value}
        rentreeLabel={CAMPAIGN_2027.rentreeLabel}
      />
    </>
  );
}
