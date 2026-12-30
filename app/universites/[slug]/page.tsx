import { COST_SOURCE, costFields } from '@/lib/data/cost-of-living';
import SourceStub from '@/components/SourceStub';
import type { Metadata } from 'next';
import PageTop from '@/components/PageTop';
import { photoName } from '@/lib/photo';
import ReadingFlight from '@/components/ReadingFlight';
import Link from 'next/link';
import fs from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { getUniversity, getAllUniversitySlugs, UNIVERSITIES } from '@/lib/universities';
import { extractFaqItems } from '@/lib/blog';
import RelatedArticles from '@/components/blog/RelatedArticles';
import mdxComponents from '@/components/blog/MdxComponents';
import { organizationRef } from '@/lib/seo';
import OFFICIAL from '@/lib/data/universities-official.json';
import { CITIES } from '@/lib/cities';
import ScrollRegion from '@/components/ScrollRegion';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

const UNI_SEO: Record<string, { title: string; description: string; ogDescription: string }> = {
  'universite-de-bordeaux': {
    title: 'Université de Bordeaux : guide complet étudiant étranger 2026',
    description: 'Guide complet pour intégrer l\'Université de Bordeaux : frais d\'inscription, bourses, logement CROUS, campus, débouchés professionnels. Conseils pour étudiants marocains, algériens et tunisiens.',
    ogDescription: 'Tout ce qu\'un étudiant marocain ou algérien doit savoir avant d\'intégrer l\'Université de Bordeaux — frais, bourses, logement, vie étudiante et carrière.',
  },
  'sorbonne-universite': {
    title: 'Sorbonne Université : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Sorbonne Université : admission, frais, logement à Paris, bourses, vie étudiante et débouchés. Le guide le plus complet pour étudiants maghrébins.',
    ogDescription: 'Sorbonne Université — guide pratique et honnête pour les étudiants marocains, algériens et tunisiens qui veulent intégrer la plus ancienne université de France.',
  },
  'universite-de-nantes': {
    title: 'Nantes Université : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à Nantes Université : admission, frais, logement, CHU, Airbus, stages et vie étudiante nantaise. Guide dédié aux étudiants maghrébins.',
    ogDescription: 'Nantes Université — guide pratique complet pour intégrer l\'université et réussir à Nantes.',
  },
  'universite-de-lille': {
    title: 'Université de Lille : guide complet étudiant étranger 2026',
    description: 'Guide complet pour étudier à l\'Université de Lille : budget mensuel vérifié, logement, médecine, position européenne, communauté maghrébine et débouchés.',
    ogDescription: 'Université de Lille, 75 000 étudiants — le guide complet pour les étudiants marocains, algériens et tunisiens : frais, budget mensuel vérifié, logement.',
  },
  'universite-lyon-1': {
    title: 'Université Lyon 1 2026 : médecine, frais 2 902 €, logement CROUS',
    description: 'Lyon 1 Claude Bernard : médecine et sciences, 42 000 étudiants. Frais hors UE 2 902€/an, campus La Doua. Stages Sanofi, bioMérieux, Boehringer. Guide 2026.',
    ogDescription: 'Lyon 1, sciences et santé — guide pratique complet : admission, frais, budget mensuel, stages pharmaceutiques et vie étudiante à Lyon.',
  },
  'universite-toulouse-3': {
    title: 'Université de Toulouse (ex-Toulouse III Paul Sabatier) : guide 2026',
    description: 'Guide complet pour étudier à l\'Université Toulouse 3 Paul Sabatier : ingénierie, aéronautique, Airbus, Thales, logement, budget mensuel. Le guide dédié aux étudiants marocains et africains.',
    ogDescription: 'Paul Sabatier, l\'université à côté d\'Airbus — guide complet pour étudier à Toulouse : sciences, aéronautique, budget maîtrisé et opportunités industrielles uniques en France.',
  },
  'universite-de-montpellier': {
    title: 'Université de Montpellier : guide étudiant étranger 2026',
    description: 'Guide complet pour étudier à l\'Université de Montpellier : faculté de médecine fondée en 1220, pharmacie, droit, logement, 300 jours de soleil. Guide pour étudiants marocains, africains et tunisiens.',
    ogDescription: 'Université de Montpellier, la plus ancienne faculté de médecine d\'Europe — guide pratique : admission, frais, budget méditerranéen, communauté africaine et vie étudiante.',
  },
  'universite-de-strasbourg': {
    title: 'Université de Strasbourg : guide étudiant étranger 2026',
    description: 'Guide complet pour étudier à l\'Université de Strasbourg : droit européen, Sciences Po, Parlement Européen, stages institutions UE, logement. Le guide pour étudiants marocains et africains.',
    ogDescription: 'Université de Strasbourg, siège du Parlement Européen — guide pratique : droit international, stages EU, double culture franco-allemande et budget mensuel.',
  },
  'aix-marseille-universite': {
    title: 'Aix-Marseille Université 2026 : frais 2 902 €, budget et logement',
    description: 'AMU : deuxième université publique de France, 67 000 étudiants. Médecine, droit, sciences. Frais hors UE 2 902€/an, 3 campus. Forte communauté maghrébine. Guide 2026.',
    ogDescription: 'Aix-Marseille Université — guide pratique pour les étudiants marocains et africains : intégration, budget, campus dispersés et vie méditerranéenne.',
  },
  'universite-cote-azur': {
    title: "Université Côte d'Azur : guide étudiant étranger 2026",
    description: "Guide complet pour étudier à l'Université Côte d'Azur à Nice : label IdEx, Sophia Antipolis, frais d'inscription, logement, budget mensuel, stages tech. Guide pour étudiants marocains et algériens.",
    ogDescription: "UCA Nice, label IdEx et Sophia Antipolis à 20 min — guide pratique pour les étudiants maghrébins : admission Campus France, frais, logement tendu et accès aux entreprises tech.",
  },
  'universite-rennes-1': {
    title: 'Université de Rennes : guide étudiant étranger 2026',
    description: "Guide complet pour étudier à l'Université de Rennes : capitale française de la cybersécurité, label Bienvenue en France ⭐⭐⭐, budget mensuel, IRISA, Orange Cyberdefense. Guide pour étudiants maghrébins.",
    ogDescription: "Université de Rennes, capital française de la cybersécurité — guide pratique : IRISA, Thales, Orange Cyberdefense, budget mensuel vérifié et label Bienvenue en France ⭐⭐⭐.",
  },
  'universite-grenoble-alpes': {
    title: 'Université Grenoble Alpes 2026 : label IdEx, physique et nanosciences',
    description: 'UGA : label IdEx, accès unique aux labos CEA/ILL/ESRF. Budget et loyers vérifiés. Schneider, STMicro. Alpes à 30 min. Guide 2026.',
    ogDescription: "UGA Grenoble, le campus scientifique le plus équipé d'Europe (ILL, ESRF, CEA) — guide pratique pour les étudiants en physique, ingénierie et IA qui veulent étudier en France.",
  },
  'universite-clermont-auvergne': {
    title: 'Université Clermont Auvergne : guide étudiant étranger 2026',
    description: "Guide complet pour étudier à l'Université Clermont Auvergne : label I-SITE, Michelin siège mondial, loyers bas, budget mensuel vérifié et logement CROUS. Guide pour étudiants marocains et algériens.",
    ogDescription: "UCA Clermont — label I-SITE, Michelin sur le campus. Guide pratique pour les étudiants maghrébins avec un budget serré.",
  },
  'universite-bourgogne': {
    title: 'Université Bourgogne Europe à Dijon : guide étudiant étranger 2026',
    description: "Guide complet pour étudier à l'Université de Bourgogne à Dijon : droit viti-vinicole unique au monde, AgroSup Dijon, budget mensuel, patrimoine UNESCO. Guide pour étudiants maghrébins.",
    ogDescription: "Université de Bourgogne, droit viti-vinicole unique en France — guide pratique : AgroSup Dijon, budget parmi les plus bas, Dijon UNESCO et 1h35 de Paris en TGV.",
  },
};

export async function generateStaticParams() {
  return getAllUniversitySlugs().map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const uni = getUniversity(params.slug);
  if (!uni) return {};
  const seo = UNI_SEO[params.slug];
  const title = seo?.title ?? `${uni.name} : guide étudiant international 2026`;
  const description = seo?.description ?? `Tout savoir sur ${uni.name} : frais d'inscription, logement CROUS, budget mensuel à ${uni.city}, programmes et avis.`;
  const ogDescription = seo?.ogDescription ?? description;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/universites/${params.slug}` },
    openGraph: {
      title,
      description: ogDescription,
      url: `${SITE_URL}/universites/${params.slug}`,
      siteName: 'Dalili',
      type: 'article',
      images: [{ url: `${SITE_URL}${uni.thumbnail}`, width: 1200, height: 675 }],
    },
  };
}

function SectionLabel({ children, id }: { children: React.ReactNode; id?: string }) {
  return <h2 id={id} className="page-h2">{children}</h2>;
}

export default async function UniversityPage({ params }: { params: { slug: string } }) {
  const uni = getUniversity(params.slug);
  if (!uni) notFound();
  const { master } = uni;
  // Guide de la ville de l'université (maillage université → ville, rendu côté serveur).
  const cityGuide = Object.values(CITIES).find(c => c.name === uni.city) ?? null;

  // Load MDX long-form content if available
  const mdxPath = path.join(process.cwd(), 'content', 'universites', `${params.slug}.mdx`);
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
      { '@type': 'ListItem', position: 2, name: 'Universités', item: `${SITE_URL}/universites` },
      { '@type': 'ListItem', position: 3, name: uni.name, item: `${SITE_URL}/universites/${uni.slug}` },
    ],
  };

  const eduSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: uni.name,
    address: {
      '@type': 'PostalAddress',
      addressLocality: uni.city,
      addressRegion: uni.region,
      addressCountry: 'FR',
    },
    url: uni.websiteUrl,
    numberOfStudents: uni.students,
    image: `${SITE_URL}${uni.thumbnail}`,
    description: UNI_SEO[params.slug]?.description ?? `Guide pour étudier à ${uni.name}`,
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${uni.name} : guide complet étudiant étranger 2026`,
    description: UNI_SEO[params.slug]?.description ?? `Guide pour étudier à ${uni.name}`,
    image: `${SITE_URL}${uni.thumbnail}`,
    author: organizationRef,
    publisher: organizationRef,
    datePublished: '2026-01-01',
    dateModified: '2026-06-18',
    mainEntityOfPage: `${SITE_URL}/universites/${params.slug}`,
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eduSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}

      <ReadingFlight />
      <main className="page">
        <PageTop
          crumbs={[{ label: 'Universités', href: '/universites' }, { label: uni.name }]}
          title={uni.name}
          lead={<>Formations, frais, logement et vie étudiante&nbsp;: ce qu’il faut savoir avant de candidater.</>}
          note={<>{uni.city}<span aria-hidden="true"> · </span>{uni.type}</>}
          photo={photoName(uni.thumbnail)}
        />
        <div className="day">
        <div className="day-inner">

          {/* ── Sur cette page ── */}
          <nav aria-label="Sur cette page" className="jump"><div>
              {[
                { href: '#informations-cles', label: 'Informations clés' },
                { href: '#formations', label: 'Formations populaires' },
                { href: '#niveau-de-vie', label: 'Niveau de vie étudiant' },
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

          {/* ── Informations clés ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="informations-cles">Informations clés — {uni.name}</SectionLabel>
            <ScrollRegion label={`Informations clés de ${uni.name}`} style={{ marginTop: 4 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-dm-sans)' }}>
                <tbody>
                  {[
                    { label: 'Ville', value: `${uni.city}, ${uni.region}` },
                    { label: 'Type', value: uni.type },
                    { label: 'Étudiants', value: `${uni.students.toLocaleString('fr-FR')}` },
                    { label: 'Venus étudier depuis l’étranger', value: `${uni.internationalStudents.toLocaleString('fr-FR')}, soit ${Math.round((uni.internationalStudents / uni.students) * 100)} %` },
                    ...(master ? [{ label: `En emploi salarié en France 18 mois après un master (diplômés ${master.cohort})`, value: `${Math.round(master.employed18)} %` }] : []),
                    { label: 'Frais inscription Licence (hors exemption)', value: `${uni.tuitionLicence.toLocaleString('fr-FR')} €/an` },
                    { label: 'Frais inscription Master (hors exemption)', value: `${uni.tuitionMaster.toLocaleString('fr-FR')} €/an` },
                  ].map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '14px 0', fontWeight: 500, fontSize: '0.9375rem', color: 'var(--ink)', width: '50%', paddingRight: 16 }}>{row.label}</td>
                      <td style={{ padding: '14px 0', fontWeight: 600, fontSize: '0.9375rem', color: 'var(--ink)' }}>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
            <SourceStub url={OFFICIAL.enrolmentSource} site="Données ouvertes du ministère de l’Enseignement supérieur" date={`Inscrits ${OFFICIAL.year}, relevés le ${OFFICIAL.readOn.split('-').reverse().join('/')}. L’emploi ne compte ni l’étranger ni les indépendants.`} />
          </section>

          {/* ── Formations populaires ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="formations">Formations populaires à {uni.name}</SectionLabel>
            <ul style={{ margin: '8px 0 0', paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {uni.popularPrograms.map((prog, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }}>→</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '0.9375rem', color: 'var(--ink)' }}>{prog}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* ── Niveau de vie étudiant ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="niveau-de-vie">Niveau de vie étudiant à {uni.city}</SectionLabel>
            {cityGuide && (
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', margin: '0 0 12px', lineHeight: 1.7 }}>
                Logement, quartiers, transports et budget détaillé :{' '}
                <Link href={`/villes/${cityGuide.slug}`} style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                  guide pour étudier à {cityGuide.name}
                </Link>
              </p>
            )}
            <dl className="cost-list">
              {[
                ['Chambre Crous', uni.costCrous], ['Appartement, seul', uni.costPrivate],
                ['Transport', costFields(uni.city).costTransport], ['Courses', uni.costFood],
              ].map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p className="cost-total">
              Un mois complet, sans aide&nbsp;: <strong>{uni.monthlyBudgetMin.toLocaleString('fr-FR')} à {uni.monthlyBudgetMax.toLocaleString('fr-FR')}&nbsp;€</strong> selon le logement
            </p>
            <SourceStub url={COST_SOURCE.url} site="Le coût de la vie étudiante, Campus France" date={`Mise à jour ${COST_SOURCE.updated}. Appartement : Carte des loyers 2025, ANIL.`} />
          </section>

          {/* ── Avantages / Inconvénients ── */}
          <section style={{ marginBottom: 56 }}>
            <SectionLabel id="avantages-inconvenients">Avantages et inconvénients — {uni.name}</SectionLabel>
            <div className="proscons">
              <div className="pros"><h3>Ce qui est bien</h3>
                <ul>
                  {uni.pros.map((pro, i) => (
                    <li key={i}>{pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cons"><h3>Ce qui l’est moins</h3>
                <ul>
                  {uni.cons.map((con, i) => (
                    <li key={i}>{con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ── Avis Dalili (résumé court de lib/universities.ts) ── */}
          <section style={{ marginBottom: 56 }}>
            <div className="opinion"><h2 id="avis-dalili" className="page-h2">Avis Dalili sur {uni.name}</h2><p>{uni.avis}</p>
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
            <SectionLabel id="liens-officiels">Liens officiels — {uni.name}</SectionLabel>
            <div className="lines-block">
              {[
                { label: `Site officiel de ${uni.name}`, url: uni.websiteUrl },
                { label: 'CROUS local — logement et restauration', url: uni.crousUrl },
                { label: 'Campus France — admission internationale', url: uni.campusFranceUrl },
                { label: 'Service-Public.fr — démarches administratives', url: 'https://www.service-public.fr' },
                { label: 'ANEF — titre de séjour en ligne', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </section>

          {/* ── Related articles ── */}
          {uni.relatedArticles.length > 0 && (
            <RelatedArticles articles={uni.relatedArticles} />
          )}

          {/* ── Autres universités (maillage entre fiches, HTML serveur) ── */}
          <section aria-labelledby="autres-universites" style={{ marginTop: 48 }}>
            <SectionLabel id="autres-universites">Autres universités pour étudiants étrangers</SectionLabel>
            <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '10px 22px' }}>
              {Object.values(UNIVERSITIES)
                .filter(u => u.slug !== uni.slug)
                .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
                .map(u => (
                  <li key={u.slug}>
                    <Link href={`/universites/${u.slug}`} style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', textDecoration: 'underline', textDecorationColor: 'var(--line)', textUnderlineOffset: 3 }}>
                      {u.name} <span style={{ color: 'var(--ink-soft)' }}>({u.city})</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>

          {/* Back */}
          <div className="back"><Link href="/universites" className="scene-link">Toutes les universités</Link>
          </div>
        </div>
        </div>
      </main>
    </>
  );
}
