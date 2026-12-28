import type { Metadata } from 'next';
import Link from 'next/link';
import CalendrierOutil from '@/components/CalendrierOutil';
import CampusFranceCalendar from '@/components/blog/CampusFranceCalendar';
import { PAYS_INFO, RENTREES } from '@/lib/calendrier-data';
import { DEFAULT_OG_IMAGE, organizationRef, faqPageJsonLd, type FaqItem } from '@/lib/seo';
import ToolFaq from '@/components/ToolFaq';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';
const PAYS_COUNT = Object.keys(PAYS_INFO).length;
const RENTREES_COUNT = Object.keys(RENTREES).length;

export const metadata: Metadata = {
  title: 'Calendrier Campus France 2027 : ton planning personnalisé par pays',
  description:
    'Génère ton planning gratuit pour la rentrée de septembre 2027 : dates limites Campus France de ton pays, entretien, choix définitif, visa, logement et arrivée, mois par mois.',
  alternates: { canonical: `${SITE_URL}/calendrier` },
  openGraph: {
    title: 'Calendrier Campus France 2027 : ton planning personnalisé par pays',
    description:
      'Génère ton planning Campus France personnalisé par pays et par rentrée : visa, logement, OFII, CAF. Mois par mois, avec les liens vers chaque guide.',
    url: `${SITE_URL}/calendrier`,
    siteName: 'Dalili',
    type: 'website',
    images: [{ ...DEFAULT_OG_IMAGE, alt: 'Calendrier Campus France 2027 — Dalili' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Calendrier Campus France 2027 : ton planning personnalisé par pays',
    description: 'Génère ton planning personnalisé mois par mois pour préparer ton arrivée en France.',
    images: [DEFAULT_OG_IMAGE.url],
  },
};

const FAQ: FaqItem[] = [
  {
    question: 'Quand commencer les démarches Campus France ?',
    answer:
      'Dès le mois d\'octobre de l\'année qui précède la rentrée : la plateforme Études en France ouvre le 1er octobre. Pour la rentrée de septembre 2027, plusieurs pays ont prolongé leur campagne : la Tunisie jusqu\'au 8 janvier 2027, le Maroc et l\'Algérie jusqu\'au 15 janvier 2027, pour tous les niveaux. Au Liban, la Licence 1 est prolongée jusqu\'au 15 janvier et les autres niveaux restent ouverts jusqu\'au 31 janvier ; au Cameroun, les autres niveaux restent ouverts jusqu\'au 1er février. Au Sénégal, Campus France annonce le 15 janvier sur sa page la plus récente, mais son calendrier affiche encore le 15 décembre 2026 : dépose sans attendre et fais confirmer. Au Cameroun, pour la Licence 1, la date affichée est le 15 décembre 2026 : le ministère ayant porté la date nationale de la Licence 1 au 15 janvier 2027, écris à ton espace Campus France avant de renoncer. Passe ton test de français le plus tôt possible : au Maroc, le reçu de paiement ou la convocation au test suffisent pour déposer le dossier. Dates relevées sur les sites officiels de Campus France le 28 décembre 2026.',
  },
  {
    question: 'Combien de temps prend le traitement du visa étudiant France ?',
    answer:
      'Il dépend du pays et de la période. Pour un long séjour depuis le Sénégal ou le Cameroun, France-Visas conseille de déposer la demande au moins 1 mois avant le départ. Il est conseillé de ne pas acheter son billet d\'avion avant d\'avoir le visa en main.',
  },
  {
    question: 'Qu\'est-ce que l\'OFII et pourquoi est-ce obligatoire ?',
    answer:
      'L\'OFII (Office Français de l\'Immigration et de l\'Intégration) permet de valider ton visa long séjour une fois arrivé en France. La validation se fait sur ANEF (administration-etrangers-en-france.interieur.gouv.fr) et est OBLIGATOIRE dans les 3 mois suivant ton arrivée. Ne pas le faire peut entraîner des problèmes pour le renouvellement de ton titre de séjour.',
  },
];

const COUNTRY_GUIDES = [
  { label: 'Maroc', href: '/pays/etudier-en-france-depuis-le-maroc' },
  { label: 'Algérie', href: '/pays/etudier-en-france-depuis-algerie' },
  { label: 'Tunisie', href: '/pays/etudier-en-france-depuis-tunisie' },
  { label: 'Sénégal', href: '/pays/etudier-en-france-depuis-senegal' },
  { label: 'Côte d’Ivoire', href: '/pays/etudier-en-france-depuis-cote-ivoire' },
  { label: 'Cameroun', href: '/pays/etudier-en-france-depuis-cameroun' },
];

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Calendrier Campus France', item: `${SITE_URL}/calendrier` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Calendrier Campus France 2027 — Dalili',
    applicationCategory: 'EducationApplication',
    operatingSystem: 'All',
    description:
      'Outil interactif gratuit pour générer un calendrier personnalisé mois par mois pour préparer ton dossier Campus France et ton arrivée en France selon ton pays et ta rentrée.',
    url: `${SITE_URL}/calendrier`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    author: organizationRef,
    dateModified: '2026-12-21',
    inLanguage: 'fr',
  },
  faqPageJsonLd(FAQ),
];

export default function CalendrierPage() {
  return (
    <>
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <main style={{ paddingTop: 100, paddingBottom: 120, minHeight: '100vh' }}>
        <div style={{ maxWidth: 820, margin: '0 auto', padding: '0 clamp(16px,2vw,32px)' }}>

          {/* Breadcrumb */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 48, flexWrap: 'wrap' }}>
            {[{ label: 'Accueil', href: '/' }, { label: 'Calendrier Campus France', href: null }].map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {item.href
                  ? <Link href={item.href} style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(239,179,112,0.92)', textDecoration: 'none' }}>{item.label}</Link>
                  : <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)' }}>{item.label}</span>
                }
                {i < 1 && <span style={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.6875rem' }}>›</span>}
              </span>
            ))}
          </nav>

          {/* Hero header */}
          <div style={{ textAlign: 'center', marginBottom: 'clamp(40px,6vw,72px)' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 16px', border: '1px solid rgba(77,143,255,0.25)', borderRadius: 100, background: 'rgba(77,143,255,0.07)', marginBottom: 20 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#4d8fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4d8fff' }}>
                Outil gratuit
              </span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(2.2rem,6vw,3.8rem)', letterSpacing: '0.04em', color: '#fff', margin: '0 0 16px', lineHeight: 1.05 }}>
              Calendrier Campus France<br />Quand faire quoi ?
            </h1>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: 'clamp(0.95rem,1.8vw,1.1rem)', color: 'rgba(255,255,255,0.72)', maxWidth: 520, margin: '0 auto 12px', lineHeight: 1.7 }}>
              Sélectionne ton pays et ta rentrée. On génère ton planning mois par mois avec exactement quoi faire et quand.
            </p>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)', margin: 0 }}>
              {PAYS_COUNT} pays · {RENTREES_COUNT} rentrées · Dates officielles 2027 relevées le 28/12/2026 · Gratuit
            </p>
          </div>

          {/* Separator */}
          <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,rgba(77,143,255,0.2),transparent)', marginBottom: 'clamp(32px,5vw,48px)' }} />

          {/* Tool */}
          <CalendrierOutil />

          {/* Contenu de référence rendu côté serveur, lisible sans JavaScript (GRO-009, 02/12/2026) */}
          <section aria-labelledby="dates-limites" style={{ marginTop: 72 }}>
            <h2 id="dates-limites" style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(1.6rem,3vw,2.2rem)', letterSpacing: '0.04em', color: '#fff', margin: '0 0 14px' }}>
              Dates limites Campus France 2027 par pays
            </h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.92rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.75)', margin: '0 0 20px' }}>
              Ton planning part de ces dates limites officielles, publiées par l’espace Campus France de chaque pays.
              Le test de français, l’entretien, le choix définitif et le visa sont détaillés étape par étape dans le{' '}
              <Link href="/blog/campus-france-calendrier-2026-2027" style={{ color: '#4d8fff', textDecoration: 'underline', textUnderlineOffset: 3 }}>guide du calendrier Campus France 2026-2027</Link>.
            </p>
            <CampusFranceCalendar />
          </section>

          <section aria-labelledby="guides-pays" style={{ marginTop: 56 }}>
            <h2 id="guides-pays" style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(1.6rem,3vw,2.2rem)', letterSpacing: '0.04em', color: '#fff', margin: '0 0 14px' }}>
              Guides pour étudier en France selon ton pays
            </h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.92rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.75)', margin: '0 0 20px' }}>
              Procédure Campus France, test de français, visa et budget, expliqués pour chaque pays :
            </p>
            <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 10, listStyle: 'none', padding: 0, margin: 0 }}>
              {COUNTRY_GUIDES.map(g => (
                <li key={g.href}>
                  <Link href={g.href} data-cta="guide_pays" data-cta-location="calendrier_pays" style={{ display: 'inline-block', padding: '10px 16px', border: '1px solid rgba(77,143,255,0.3)', borderRadius: 100, fontFamily: 'var(--font-montserrat)', fontWeight: 600, fontSize: '0.78rem', color: '#fff', textDecoration: 'none' }}>
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <ToolFaq id="faq-calendrier" title="Questions fréquentes sur le calendrier Campus France" items={FAQ} />

          {/* Cross-links */}
          <div style={{ marginTop: 80, paddingTop: 48, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20, maxWidth: 820, margin: '0 auto' }}>
              {[
                {
                  title: 'Simulateur budget',
                  desc: 'Calcule ton budget mensuel exact selon ta ville et ton logement.',
                  href: '/simulateur',
                  label: 'Estimer mon budget →',
                },
                {
                  title: 'Checklist arrivée',
                  desc: '32 démarches dans le bon ordre pour bien préparer ton arrivée.',
                  href: '/checklist',
                  label: 'Télécharger la checklist →',
                },
                {
                  title: 'Guide Campus France',
                  desc: 'Tout sur la procédure CEF : dossier, entretien, avis favorable.',
                  href: '/blog/campusfrance-maroc-guide-complet',
                  label: 'Lire le guide →',
                },
              ].map(item => (
                <div key={item.href} style={{ padding: 24, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16 }}>
                  <h3 style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.9rem', color: '#fff', margin: '0 0 8px' }}>{item.title}</h3>
                  <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.82rem', color: 'rgba(255,255,255,0.82)', margin: '0 0 16px', lineHeight: 1.6 }}>{item.desc}</p>
                  <Link href={item.href} data-cta={item.href.replace(/^\//, '')} data-cta-location="calendrier_related" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4d8fff', textDecoration: 'none' }}>
                    {item.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </>
  );
}
