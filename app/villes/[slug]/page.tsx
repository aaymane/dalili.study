import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import fs from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { getCity, getAllCitySlugs } from '@/lib/cities';
import { existingPublicAsset } from '@/lib/public-assets';
import { extractFaqItems } from '@/lib/blog';
import RelatedArticles from '@/components/blog/RelatedArticles';
import { BLUR_DATA } from '@/lib/blur-data';
import mdxComponents from '@/components/blog/MdxComponents';
import { DEFAULT_OG_IMAGE, organizationRef } from '@/lib/seo';
import ScrollRegion from '@/components/ScrollRegion';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

const CITY_SEO: Record<string, { title: string; description: string; ogDescription: string }> = {
  'etudier-a-bordeaux': {
    title: 'Étudier à Bordeaux : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Bordeaux : budget mensuel, logement CROUS, quartiers étudiants, jobs, stages et universités. Conseils pratiques pour étudiants marocains, algériens et tunisiens.',
    ogDescription: 'Tout ce qu\'il faut savoir avant d\'étudier à Bordeaux — budget, logement, vie étudiante, communauté maghrébine et opportunités professionnelles.',
  },
  'etudier-a-paris': {
    title: 'Étudier à Paris : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Paris : budget réaliste, logement, arrondissements étudiants, grandes écoles, jobs et démarches administratives pour étudiants maghrébins.',
    ogDescription: 'Étudier à Paris en tant qu\'étudiant marocain, algérien ou tunisien : budget, logement, Sorbonne, Sciences Po, Grande Mosquée et vie quotidienne.',
  },
  'etudier-a-nantes': {
    title: 'Étudier à Nantes : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Nantes : budget étudiant, logement CROUS, quartiers, Centrale Nantes, Audencia, jobs et stages en Loire-Atlantique.',
    ogDescription: 'Nantes, la ville la mieux notée de France — guide pratique pour les étudiants marocains, algériens et tunisiens qui s\'installent à Nantes.',
  },
  'etudier-a-lyon': {
    title: 'Étudier à Lyon : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Lyon : budget, INSA Lyon, EM Lyon, Université Lyon 1, quartiers étudiants, communauté maghrébine et opportunités pharma/biotech.',
    ogDescription: 'Lyon, capitale de la gastronomie et de l\'industrie pharmaceutique — guide pratique pour étudier à Lyon quand on vient du Maroc, d\'Algérie ou de Tunisie.',
  },
  'etudier-a-toulouse': {
    title: 'Étudier à Toulouse 2026 : Airbus, ISAE-SUPAERO, budget 700€/mois — guide étranger',
    description: 'Toulouse, capitale aérospatiale : Airbus, Thales, ISAE-SUPAERO recrutent sur place. Budget 700-1050€/mois, CROUS dès 200€. Paul Sabatier, UT1 Capitole. Stages garantis. Guide complet 2026.',
    ogDescription: 'Toulouse, capitale mondiale de l\'aéronautique — guide pratique pour étudier à Toulouse quand on vient du Maroc, d\'Algérie ou du Sénégal.',
  },
  'etudier-a-montpellier': {
    title: 'Étudier à Montpellier : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Montpellier : budget, faculté de médecine, logement CROUS, soleil méditerranéen, quartiers et communauté africaine. Mis à jour 2026.',
    ogDescription: 'Montpellier, la ville la plus ensoleillée de France — guide pratique pour étudier à Montpellier en médecine, droit ou sciences humaines.',
  },
  'etudier-a-strasbourg': {
    title: 'Étudier à Strasbourg : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Strasbourg : budget, institutions européennes, logement, quartiers, Université de Strasbourg, Sciences Po et vie franco-allemande. 2026.',
    ogDescription: 'Strasbourg, capitale du Parlement Européen — guide pratique pour étudier à Strasbourg en droit, sciences po et relations internationales.',
  },
  'etudier-a-lille': {
    title: 'Étudier à Lille : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Lille : budget serré, EDHEC, IESEG, Université de Lille, quartier Wazemmes, logement et connexions Paris/Bruxelles/Londres. 2026.',
    ogDescription: 'Lille, la moins chère des grandes villes françaises — guide pratique pour étudier à Lille avec un budget maîtrisé quand on vient du Maghreb ou d\'Afrique.',
  },
  'etudier-a-marseille': {
    title: 'Étudier à Marseille 2026 : budget 650€/mois, CROUS 185€, guide étudiant étranger',
    description: 'Marseille : ville étudiante la moins chère de France. Budget 650-900€/mois, CROUS dès 185€, 3 campus AMU, 80 000 étudiants dont 20 000 maghrébins. Logement, jobs, quartiers. Guide 2026.',
    ogDescription: 'Marseille, porte de la Méditerranée — guide pratique : budget réel, meilleurs quartiers, communauté maghrébine et opportunités étudiantes à AMU.',
  },
  'etudier-a-nice': {
    title: "Étudier à Nice : guide complet étudiant étranger 2026",
    description: "Guide complet pour étudier à Nice : Université Côte d'Azur (IdEx), budget, logement, Côte d'Azur, aéroport international et stages à Sophia Antipolis. Mis à jour 2026.",
    ogDescription: "Nice, la Côte d'Azur et l'UCA label d'excellence — guide pratique pour étudier à Nice en tant qu'étudiant marocain, algérien ou tunisien.",
  },
  'etudier-a-rennes': {
    title: 'Étudier à Rennes : guide complet étudiant étranger 2026',
    description: "Guide complet pour étudier à Rennes : Université de Rennes, INSA, budget abordable, logement CROUS, French Tech et vie étudiante bretonne. Mis à jour 2026.",
    ogDescription: "Rennes, capitale étudiante de Bretagne — guide pratique pour étudier à Rennes avec un budget maîtrisé quand on vient du Maghreb ou d'Afrique.",
  },
  'etudier-a-grenoble': {
    title: 'Étudier à Grenoble : guide complet étudiant étranger 2026',
    description: "Guide complet pour étudier à Grenoble : Grenoble INP, Université Grenoble Alpes, CEA, STMicroelectronics, budget, logement et ski dans les Alpes. Mis à jour 2026.",
    ogDescription: "Grenoble, capitale mondiale des sciences et de la recherche — guide pratique pour étudier à Grenoble en ingénierie, physique et informatique.",
  },
  'etudier-a-clermont-ferrand': {
    title: 'Étudier à Clermont-Ferrand : guide complet étudiant étranger 2026',
    description: "Guide complet pour étudier à Clermont-Ferrand : Université Clermont Auvergne, Michelin, budget le plus bas de France, logement CROUS et volcans d'Auvergne. Mis à jour 2026.",
    ogDescription: "Clermont-Ferrand, la ville universitaire la moins chère de France — guide pratique pour étudier avec un budget serré et des entreprises mondiales sur le campus.",
  },
  'etudier-a-dijon': {
    title: 'Étudier à Dijon : guide complet étudiant étranger 2026',
    description: "Guide complet pour étudier à Dijon : Université de Bourgogne, droit, agronomie, budget abordable, logement et centre historique classé UNESCO. Mis à jour 2026.",
    ogDescription: "Dijon, capitale des Ducs de Bourgogne et ville étudiante méconnue — guide pratique pour étudier à Dijon en droit, sciences et agronomie.",
  },
};

export async function generateStaticParams() {
  return getAllCitySlugs().map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const city = getCity(params.slug);
  if (!city) return {};
  const seo = CITY_SEO[params.slug];
  const title = seo?.title ?? `Étudier à ${city.name} : guide étudiant étranger 2026`;
  const description = seo?.description ?? `Tout savoir pour étudier à ${city.name} : budget mensuel, logement, transport, universités et quartiers étudiants. Guide par Dalili.`;
  const ogDescription = seo?.ogDescription ?? description;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/villes/${params.slug}` },
    openGraph: {
      title,
      description: ogDescription,
      url: `${SITE_URL}/villes/${params.slug}`,
      siteName: 'Dalili',
      type: 'article',
      images: existingPublicAsset(city.thumbnail)
        ? [{ url: `${SITE_URL}${city.thumbnail}`, width: 1200, height: 675 }]
        : [DEFAULT_OG_IMAGE],
    },
  };
}

function SectionLabel({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} style={{ display: 'inline-flex', margin: '0 0 12px', padding: '4px 14px', border: '1px solid rgba(239,179,112,0.22)', borderRadius: 100, background: 'rgba(239,179,112,0.05)', scrollMarginTop: 100 }}>
      <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(239,179,112,0.92)' }}>{children}</span>
    </h2>
  );
}

export default async function VillePage({ params }: { params: { slug: string } }) {
  const city = getCity(params.slug);
  if (!city) notFound();
  const cover = existingPublicAsset(city.thumbnail);

  // Load MDX long-form content if it exists
  const mdxPath = path.join(process.cwd(), 'content', 'villes', `${params.slug}.mdx`);
  let mdxContent: React.ReactElement | null = null;
  let faqItems: { question: string; answer: string }[] = [];

  if (fs.existsSync(mdxPath)) {
    const raw = fs.readFileSync(mdxPath, 'utf8');
    faqItems = extractFaqItems(raw);
    const { content } = await compileMDX({
      source: raw,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      components: mdxComponents as any,
      options: {
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeSlug],
        },
      },
    });
    mdxContent = content;
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Villes', item: `${SITE_URL}/villes` },
      { '@type': 'ListItem', position: 3, name: `Étudier à ${city.name}`, item: `${SITE_URL}/villes/${city.slug}` },
    ],
  };

  const placeSchema = {
    '@context': 'https://schema.org',
    '@type': 'City',
    name: city.name,
    containedInPlace: { '@type': 'AdministrativeArea', name: city.region },
    address: { '@type': 'PostalAddress', addressLocality: city.name, addressCountry: 'FR' },
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `Étudier à ${city.name} : guide complet étudiant étranger 2026`,
    description: CITY_SEO[params.slug]?.description ?? `Guide pour étudier à ${city.name}`,
    image: cover ? `${SITE_URL}${cover}` : DEFAULT_OG_IMAGE.url,
    author: organizationRef,
    publisher: organizationRef,
    datePublished: '2026-01-01',
    dateModified: '2026-06-18',
    mainEntityOfPage: `${SITE_URL}/villes/${params.slug}`,
  };

  const faqSchema = faqItems.length > 0
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.map(item => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      }
    : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}

      <main style={{ paddingTop: 100, paddingBottom: 120, minHeight: '100vh' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 clamp(16px,2vw,32px)' }}>

          {/* Breadcrumb */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40, flexWrap: 'wrap' }}>
            {[{ label: 'Accueil', href: '/' }, { label: 'Villes', href: '/villes' }, { label: `Étudier à ${city.name}`, href: null }].map((item, i, arr) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {item.href
                  ? <Link href={item.href} style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(239,179,112,0.92)', textDecoration: 'none' }}>{item.label}</Link>
                  : <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)' }}>{item.label}</span>
                }
                {i < arr.length - 1 && <span style={{ color: 'rgba(255,255,255,0.92)', fontSize: '0.6875rem' }}>›</span>}
              </span>
            ))}
          </nav>

          {/* Header */}
          <div style={{ marginBottom: 56 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#EFB370', padding: '4px 12px', border: '1px solid rgba(239,179,112,0.3)', borderRadius: 100, background: 'rgba(239,179,112,0.08)' }}>{city.region}</span>
              <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.88)' }}>{city.students.toLocaleString('fr-FR')} étudiants</span>
            </div>

            <h1 style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(3.5rem,9vw,7rem)', lineHeight: 0.88, letterSpacing: '0.03em', color: '#fff', margin: '0 0 14px' }}>
              Étudier à<br />{city.name}
            </h1>

            <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '1.05rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.75, margin: '0 0 32px' }}>{city.tagline}</p>

            {/* Cover thumbnail (masquée si la photo de la ville n'existe pas encore) */}
            {cover && (
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(239,179,112,0.18)', boxShadow: '0 24px 80px rgba(0,0,0,0.55)' }}>
              <Image
                src={city.thumbnail}
                alt={`Étudier à ${city.name}`}
                fill
                sizes="(max-width:900px) 100vw, 860px"
                style={{ objectFit: 'cover' }}
                // No blur entry yet for a newly added city → plain placeholder
                // instead of next/image's missing-blurDataURL error.
                placeholder={BLUR_DATA[city.thumbnail] ? 'blur' : 'empty'}
                blurDataURL={BLUR_DATA[city.thumbnail]}
                priority
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 60%, rgba(1,4,16,0.4) 100%)' }} />
            </div>
            )}
          </div>

          {/* ── Sur cette page ── */}
          <nav aria-label="Sur cette page" style={{ marginBottom: 56, padding: '18px 22px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16 }}>
            <div style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.72)', marginBottom: 12 }}>
              Sur cette page
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
              {[
                { href: '#cout-de-la-vie', label: 'Coût de la vie' },
                { href: '#universites', label: 'Universités' },
                { href: '#logement', label: 'Logement' },
                { href: '#quartiers', label: 'Quartiers étudiants' },
                { href: '#avantages-inconvenients', label: 'Avantages & inconvénients' },
                { href: '#avis-dalili', label: 'Avis Dalili' },
                { href: '#liens-officiels', label: 'Liens officiels' },
              ].map(link => (
                <a key={link.href} href={link.href} style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.82rem', fontWeight: 500, color: 'rgba(239,179,112,0.92)', textDecoration: 'none' }}>
                  {link.label}
                </a>
              ))}
            </div>
          </nav>

          {/* ── Coût de la vie ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="cout-de-la-vie">Coût de la vie à {city.name}</SectionLabel>
            <ScrollRegion label={`Coût de la vie à ${city.name}`} style={{ marginTop: 8 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-dm-sans)', minWidth: 480 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    {['Chambre CROUS', 'Studio privé', 'Colocation', 'Transport', 'Budget mensuel moyen'].map(h => (
                      <th key={h} style={{ padding: '10px 8px', textAlign: 'left', fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.88)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {[city.costCrous, city.costStudio, city.costColoc, city.costTransport, `${city.monthlyBudgetMin}–${city.monthlyBudgetMax}€`].map((val, i) => (
                      <td key={i} style={{ padding: '14px 8px', fontWeight: 600, fontSize: '0.82rem', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{val}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </ScrollRegion>
          </section>

          {/* ── Universités ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="universites">Universités à {city.name}</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {city.universities.map(uni => {
                const cardStyle = {
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 18px',
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12,
                } as const;
                const label = <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 500, fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>{uni.name}</span>;

                if (uni.slug) {
                  return (
                    <Link key={uni.name} href={`/universites/${uni.slug}`} style={{ ...cardStyle, textDecoration: 'none', transition: 'border-color 0.2s, background 0.2s' }}>
                      {label}
                      <span style={{ color: '#EFB370', fontSize: '0.8rem' }}>→</span>
                    </Link>
                  );
                }

                if (uni.url) {
                  // No dedicated université page on the site — external link to the school's official site.
                  return (
                    <a key={uni.name} href={uni.url} target="_blank" rel="noopener noreferrer" style={{ ...cardStyle, textDecoration: 'none', transition: 'border-color 0.2s, background 0.2s' }}>
                      {label}
                      <span style={{ color: '#EFB370', fontSize: '0.8rem' }}>↗</span>
                    </a>
                  );
                }

                // No dedicated page and no known official site — plain text, no dead link.
                return (
                  <div key={uni.name} style={cardStyle}>
                    {label}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ── Trouver un logement ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="logement">Trouver un logement à {city.name}</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {[
                { label: `CROUS de ${city.name} — résidences universitaires`, url: city.crousUrl },
                { label: 'Studapart — logements étudiants vérifiés', url: 'https://www.studapart.com' },
                { label: 'HousingAnywhere — location depuis l\'étranger', url: 'https://housinganywhere.com' },
                { label: 'VISALE — garantie locative gratuite', url: 'https://www.visale.fr' },
                { label: 'DossierFacile — dossier certifié gouvernement', url: 'https://www.dossierfacile.logement.gouv.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                  padding: '14px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12, fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', fontWeight: 500,
                  color: 'rgba(255,255,255,0.92)', textDecoration: 'none',
                  transition: 'border-color 0.2s, color 0.2s',
                }}
                >
                  <span>{link.label}</span>
                  <span style={{ color: '#EFB370', flexShrink: 0 }}>↗</span>
                </a>
              ))}
            </div>
          </section>

          {/* ── Quartiers étudiants ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="quartiers">Quartiers étudiants à {city.name}</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
              {city.neighborhoods.map((n, i) => (
                <div key={i} style={{ padding: 24, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16 }}>
                  <h3 style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.82rem', color: '#fff', margin: '0 0 10px' }}>{n.name}</h3>
                  <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '0.875rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.72, margin: 0 }}>{n.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Avantages / Inconvénients ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="avantages-inconvenients">Avantages et inconvénients d&apos;étudier à {city.name}</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px,100%), 1fr))', gap: 16, marginTop: 12 }}>
              <div style={{ padding: 24, background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.14)', borderRadius: 16 }}>
                <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#10B981', margin: '0 0 14px' }}>✅ Avantages</p>
                <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {city.pros.map((pro, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <span style={{ color: '#10B981', flexShrink: 0 }}>+</span>
                      <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.6 }}>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ padding: 24, background: 'rgba(244,63,94,0.04)', border: '1px solid rgba(244,63,94,0.14)', borderRadius: 16 }}>
                <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#F43F5E', margin: '0 0 14px' }}>❌ Inconvénients</p>
                <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {city.cons.map((con, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <span style={{ color: '#F43F5E', flexShrink: 0 }}>–</span>
                      <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.6 }}>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ── Avis Dalili (from lib/cities.ts data) ── */}
          <section style={{ marginBottom: 56 }}>
            <div style={{ padding: 'clamp(24px,3vw,36px)', background: 'rgba(239,179,112,0.05)', border: '1px solid rgba(239,179,112,0.2)', borderRadius: 20 }}>
              <h2 id="avis-dalili" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#EFB370', margin: '0 0 16px', scrollMarginTop: 100 }}>★ Avis Dalili sur {city.name}</h2>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '1rem', color: 'rgba(255,255,255,0.78)', lineHeight: 1.75, margin: 0 }}>{city.avis}</p>
            </div>
          </section>

          {/* ── Long-form MDX content ── */}
          {mdxContent && (
            <section style={{ marginBottom: 56 }}>
              <div className="city-mdx-body">
                {mdxContent}
              </div>
            </section>
          )}

          {/* ── Liens officiels ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="liens-officiels">Liens officiels — {city.name}</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {[
                { label: `${city.transportName} — abonnements et plans`, url: city.transportUrl },
                { label: `Préfecture — titre de séjour et démarches`, url: city.prefectureUrl },
                { label: `CAF locale — aide au logement`, url: city.cafUrl },
                { label: 'CROUS national — demande DSE', url: 'https://www.messervices.etudiant.gouv.fr' },
                { label: 'Service-Public.fr — toutes les démarches', url: 'https://www.service-public.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                  padding: '14px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12, fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', fontWeight: 500,
                  color: 'rgba(255,255,255,0.92)', textDecoration: 'none',
                  transition: 'border-color 0.2s, color 0.2s',
                }}
                >
                  <span>{link.label}</span>
                  <span style={{ color: '#EFB370', flexShrink: 0 }}>↗</span>
                </a>
              ))}
            </div>
          </section>

          {/* Simulator CTA */}
          <div style={{
            margin: '40px 0',
            padding: 'clamp(20px,3vw,32px)',
            background: 'rgba(1,77,248,0.07)',
            border: '1px solid rgba(77,143,255,0.18)',
            borderRadius: 20,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap',
          }}>
            <div>
              <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4d8fff', margin: '0 0 8px' }}>
                Outil gratuit
              </p>
              <h3 style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(1.2rem,2.5vw,1.6rem)', letterSpacing: '0.04em', color: '#fff', margin: '0 0 6px' }}>
                Calcule ton budget à {city.name}
              </h3>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.82rem', color: 'rgba(255,255,255,0.92)', margin: 0 }}>
                Loyer, nourriture, transport, CAF — estimation personnalisée en 5 questions.
              </p>
            </div>
            <Link href={`/simulateur`} data-cta="simulateur" data-cta-location="ville" style={{
              display: 'inline-block', flexShrink: 0,
              padding: '13px 26px', borderRadius: 12,
              background: 'linear-gradient(135deg,#014DF8,#4d8fff)',
              fontFamily: 'var(--font-montserrat)', fontWeight: 700,
              fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase',
              color: '#fff', textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(1,77,248,0.3)',
              whiteSpace: 'nowrap',
            }}>
              Calculer mon budget →
            </Link>
          </div>

          {/* Related articles */}
          {city.relatedArticles.length > 0 && <RelatedArticles articles={city.relatedArticles} />}

          {/* Back */}
          <div style={{ marginTop: 40 }}>
            <Link href="/villes" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 600, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(239,179,112,0.92)', textDecoration: 'none' }}>
              ← Toutes les villes
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
