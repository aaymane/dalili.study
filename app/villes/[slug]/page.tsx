import type { Metadata } from 'next';
import PageTop from '@/components/PageTop';
import { photoName } from '@/lib/photo';
import ReadingFlight from '@/components/ReadingFlight';
import BudgetScene from '@/components/BudgetScene';
import SourceStub from '@/components/SourceStub';
import CROUS from '@/lib/data/crous-residences.json';
import { getOfficialRent } from '@/lib/official-rent';
import { REGULATORY_FIGURES, getTierAt } from '@/lib/data/regulatory-figures';
import Link from 'next/link';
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
import mdxComponents from '@/components/blog/MdxComponents';
import { DEFAULT_OG_IMAGE, organizationRef } from '@/lib/seo';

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
    title: 'Étudier à Toulouse 2026 : Airbus, ISAE-SUPAERO, budget et logement',
    description: 'Toulouse, capitale aérospatiale : Airbus, Thales, ISAE-SUPAERO recrutent sur place. Budget mensuel et loyers vérifiés. Paul Sabatier, UT1 Capitole. Stages garantis. Guide complet 2026.',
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
    ogDescription: 'Lille — guide pratique pour étudier à Lille avec un budget maîtrisé quand on vient du Maghreb ou d\'Afrique.',
  },
  'etudier-a-marseille': {
    title: 'Étudier à Marseille 2026 : budget, logement et guide étudiant étranger',
    description: 'Étudier à Marseille : budget mensuel et loyers vérifiés, 3 campus AMU, environ 67 000 étudiants. Logement, jobs, quartiers. Guide 2026.',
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
    description: "Guide complet pour étudier à Clermont-Ferrand : Université Clermont Auvergne, Michelin, loyers modérés, logement CROUS et volcans d'Auvergne. Mis à jour 2026.",
    ogDescription: "Clermont-Ferrand, des loyers parmi les plus bas des villes étudiantes — guide pratique pour étudier avec un budget serré et des entreprises mondiales sur le campus.",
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
  return <h2 id={id} className="page-h2">{children}</h2>;
}

/** Ancres posées par la page elle-même : un intertitre « Logement » du guide ne doit pas doubler #logement. */
const PAGE_ANCHORS = new Set(['cout-de-la-vie', 'universites', 'logement', 'quartiers', 'avantages-inconvenients', 'avis-dalili', 'liens-officiels']);

interface HtmlNode { properties?: Record<string, unknown>; children?: HtmlNode[] }

function uniqueAnchors() {
  const walk = (node: HtmlNode) => {
    const id = node.properties?.id;
    if (node.properties && typeof id === 'string' && PAGE_ANCHORS.has(id)) node.properties.id = `guide-${id}`;
    node.children?.forEach(walk);
  };
  return walk;
}

export default async function VillePage({ params }: { params: { slug: string } }) {
  const city = getCity(params.slug);
  if (!city) notFound();
  const cover = existingPublicAsset(city.thumbnail);
  const rent = getOfficialRent(city.name);
  const compteBloque = getTierAt(REGULATORY_FIGURES.compteBloqueMensuel);

  // Load MDX long-form content if it exists
  const mdxPath = path.join(process.cwd(), 'content', 'villes', `${params.slug}.mdx`);
  const residences = (CROUS.cities as Record<string, { name: string; address: string }[]>)[city.name] ?? [];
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
          // Mêmes ancres qu'avant la refonte (Google y renvoie) ; seules celles déjà prises par la page sont préfixées.
          rehypePlugins: [rehypeSlug, uniqueAnchors],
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

      <ReadingFlight />
      <main className="page">
        <PageTop
          crumbs={[{ label: 'Villes', href: '/villes' }, { label: city.name }]}
          title={<>Étudier à {city.name}</>}
          lead={city.tagline.replace(/'/g, '’')}
          note={city.region}
          photo={cover ? photoName(cover) : undefined}
        />
        <div className="day">
        {rent && <BudgetScene required={compteBloque.value} city={city.name} />}
        <div className="day-inner">

          {/* ── Sur cette page ── */}
          <nav aria-label="Sur cette page" className="jump"><div>
              {[
                { href: '#cout-de-la-vie', label: 'Coût de la vie' },
                { href: '#universites', label: 'Universités' },
                { href: '#logement', label: 'Logement' },
                { href: '#quartiers', label: 'Quartiers étudiants' },
                { href: '#avantages-inconvenients', label: 'Avantages & inconvénients' },
                { href: '#avis-dalili', label: 'Avis Dalili' },
                { href: '#liens-officiels', label: 'Liens officiels' },
              ].map(link => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          </nav>

          {/* ── Coût de la vie : les prix se lisent chez ceux qui les fixent ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="cout-de-la-vie">Les prix à jour à {city.name}</SectionLabel>
            <p className="page-text">Les tarifs des résidences et des transports changent chaque année. Vérifie-les ici avant de faire ton budget.</p>
            <SourceStub url={city.crousUrl} site={`Crous, à ${city.name}`} date="Prix des chambres et des repas" />
            <SourceStub url={city.transportUrl} site={city.transportName} date="Abonnement étudiant ou jeune" />
          </section>

          {/* ── Universités ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="universites">Universités à {city.name}</SectionLabel>
            <div className="lines-block">
              {city.universities.map(uni => {
                const label = <span>{uni.name}</span>;

                if (uni.slug) {
                  return (
                    <Link key={uni.name} href={`/universites/${uni.slug}`}>
                      {label}
                    </Link>
                  );
                }

                if (uni.url) {
                  // No dedicated université page on the site — external link to the school's official site.
                  return (
                    <a key={uni.name} href={uni.url} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  );
                }

                // No dedicated page and no known official site — plain text, no dead link.
                return (
                  <div key={uni.name}>
                    {label}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ── Trouver un logement ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="logement">Trouver un logement à {city.name}</SectionLabel>
            <div className="lines-block">
              {[
                { label: `CROUS de ${city.name} — résidences universitaires`, url: city.crousUrl },
                { label: 'Studapart — logements étudiants vérifiés', url: 'https://www.studapart.com' },
                { label: 'HousingAnywhere — location depuis l\'étranger', url: 'https://housinganywhere.com' },
                { label: 'VISALE — garantie locative gratuite', url: 'https://www.visale.fr' },
                { label: 'DossierFacile — dossier certifié gouvernement', url: 'https://www.dossierfacile.logement.gouv.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
            {residences.length > 0 && (
              <>
                <details className="finder-more">
                  <summary>Voir les {residences.length} résidences Crous à {city.name} et autour</summary>
                  <ul className="residences">
                    {residences.map(r => <li key={r.name}><b>{r.name}</b><span>{r.address}</span></li>)}
                  </ul>
                </details>
                <SourceStub url={CROUS.source} site="Liste officielle des résidences Crous" date={`Relevée le ${CROUS.readOn.split('-').reverse().join('/')}. Les chambres libres sont sur trouverunlogement.lescrous.fr.`} />
              </>
            )}
          </section>

          {/* ── Quartiers étudiants ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="quartiers">Quartiers étudiants à {city.name}</SectionLabel>
            <div className="pairs">
              {city.neighborhoods.map((n, i) => (
                <div key={i}><h3>{n.name}</h3><p>{n.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Avantages / Inconvénients ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="avantages-inconvenients">Étudier à {city.name}, le pour et le contre</SectionLabel>
            <div className="proscons">
              <div className="pros"><h3>Ce qui est bien</h3>
                <ul>
                  {city.pros.map((pro, i) => (
                    <li key={i}>{pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cons"><h3>Ce qui l’est moins</h3>
                <ul>
                  {city.cons.map((con, i) => (
                    <li key={i}>{con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ── Avis Dalili (from lib/cities.ts data) ── */}
          <section style={{ marginBottom: 56 }}>
            <div className="opinion"><h2 id="avis-dalili" className="page-h2">Avis Dalili sur {city.name}</h2><p>{city.avis}</p>
            </div>
          </section>

          {/* ── Long-form MDX content ── */}
          {mdxContent && (
            <section style={{ marginBottom: 56 }}>
              <div className="prose">
                {mdxContent}
              </div>
            </section>
          )}

          {/* ── Liens officiels ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="liens-officiels">Liens officiels — {city.name}</SectionLabel>
            <div className="lines-block">
              {[
                { label: `${city.transportName} — abonnements et plans`, url: city.transportUrl },
                { label: `Préfecture — titre de séjour et démarches`, url: city.prefectureUrl },
                { label: `CAF locale — aide au logement`, url: city.cafUrl },
                { label: 'CROUS — trouver un logement', url: 'https://trouverunlogement.lescrous.fr' },
                { label: 'Service-Public.fr — toutes les démarches', url: 'https://www.service-public.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </section>

          <aside className="tool-cta" aria-label="Outil gratuit Dalili">
            <p className="tool-cta-title">Ton budget à {city.name}, poste par poste</p>
            <p>Loyer, nourriture, transport, aides&nbsp;: quelques questions, une estimation à ton cas.</p>
            <div><Link className="tool-cta-main" href="/simulateur" data-cta="simulateur" data-cta-location="ville">Faire mon budget</Link></div>
          </aside>

          {/* Related articles */}
          {city.relatedArticles.length > 0 && <RelatedArticles articles={city.relatedArticles} />}

          {/* Back */}
          <div className="back"><Link href="/villes" className="scene-link">Toutes les villes</Link>
          </div>
        </div>
        </div>
      </main>
    </>
  );
}
