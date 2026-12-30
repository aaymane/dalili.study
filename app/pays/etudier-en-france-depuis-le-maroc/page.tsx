import CountryPass from '@/components/CountryPass';
import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import Link from 'next/link';
import RelatedArticles from '@/components/blog/RelatedArticles';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';
import { CampusFranceDeadlines } from '@/components/blog/CampusFranceCalendar';
import ToolCTA from '@/components/blog/ToolCTA';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

export const metadata: Metadata = {
  title: 'Étudier en France depuis le Maroc : guide complet 2026',
  description: 'Tout savoir pour venir étudier en France depuis le Maroc : Campus France Maroc, visa étudiant, délais réels, consulats, documents et démarches à l\'arrivée.',
  alternates: { canonical: `${SITE_URL}/pays/etudier-en-france-depuis-le-maroc` },
  openGraph: {
    title: 'Étudier en France depuis le Maroc 2026 | Dalili',
    description: 'Guide complet Campus France Maroc, visa étudiant français, délais réels et démarches pour étudiants marocains.',
    url: `${SITE_URL}/pays/etudier-en-france-depuis-le-maroc`,
    siteName: 'Dalili', type: 'article',
    images: [DEFAULT_OG_IMAGE],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Pays', item: `${SITE_URL}/pays` },
    { '@type': 'ListItem', position: 3, name: 'Maroc', item: `${SITE_URL}/pays/etudier-en-france-depuis-le-maroc` },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Comment s\'inscrire à Campus France depuis le Maroc ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour s\'inscrire à Campus France depuis le Maroc, créez un compte sur la plateforme Études en France (etudesenfrance.diplomatie.gouv.fr). Remplissez votre dossier en ligne avec votre projet d\'études, vos relevés de notes et choisissez 7 formations au maximum, dont 3 en Licence 1. Les frais de dossier sont de 1 900 MAD, à payer en ligne par carte.',
      },
    },
    {
      '@type': 'Question',
      name: 'Quels documents faut-il pour le visa étudiant depuis le Maroc ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour le visa étudiant France depuis le Maroc, il faut : un passeport valide, le baccalauréat marocain, les relevés de notes post-bac, une lettre d\'admission d\'un établissement français, des justificatifs de ressources (891,80 €/mois minimum depuis le 1er décembre 2026, 877,50 €/mois d’août à novembre 2026, 615 €/mois avant août 2026), une assurance voyage et le reçu des frais de visa (50 €).',
      },
    },
    {
      '@type': 'Question',
      name: 'Combien de temps dure la procédure Campus France Maroc ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'La procédure Campus France Maroc dure en général 5 à 10 semaines en période normale : 3 à 6 semaines pour le traitement du dossier et l\'entretien, puis 2 à 4 semaines pour l\'instruction consulaire. En période estivale (juin–août), les délais peuvent atteindre 10 à 14 semaines.',
      },
    },
  ],
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <tr style={{ borderBottom: '1px solid var(--line)' }}>
      <td style={{ padding: '13px 0', fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', paddingRight: 20, width: '45%' }}>{label}</td>
      <td style={{ padding: '13px 0', fontFamily: 'var(--font-dm-sans)', fontWeight: 600, fontSize: '0.9375rem', color: 'var(--ink)', overflowWrap: 'anywhere' }}>{value}</td>
    </tr>
  );
}

export default function MarocPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Pays', href: '/pays' }, { label: 'Maroc' }]}
          title={<>Étudier en France<br />depuis le Maroc.</>}
          lead={<>La France est la première destination des étudiants marocains à l&apos;international. Voici la procédure réelle — pas la version officielle, celle que vivent les étudiants.</>}
          aside={<CountryPass country="maroc" />}
        />
        <div className="day">
        <div className="day-inner">


          {/* Contacts essentiels */}
          {/* Dates limites Campus France (lib/data/campus-france-calendar.ts) */}
          <section style={{ marginBottom: 48 }}>
            <CampusFranceDeadlines country="maroc" />
          </section>

          {/* Découverte des outils (sprint 8, chantier 3) : un seul encart, après les dates limites */}
          <section style={{ marginBottom: 48 }}>
            <ToolCTA tools={['calendrier', 'simulateur']} location="pays" />
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Contacts essentiels</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Campus France Maroc (Rabat)" value="3 bis, rue Larbi Ben Abdellah, Rabat — 05 37 73 93 73" />
                <Row label="Campus France Maroc (Casablanca)" value="Résidence Zénith 1, Bd Zerktouni, Casablanca — 05 22 47 00 35" />
                <Row label="Consulat général de France à Casablanca" value="1, Place de France, Casablanca — +212 5 22 48 92 00" />
                <Row label="Ambassade de France à Rabat" value="3, rue Sahnoun, Rabat — +212 5 37 68 97 00" />
                <Row label="Site officiel Campus France Maroc" value="maroc.campusfrance.org" />
              </tbody>
            </table>
          </section>

          {/* Délais visa réels */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Procédure et délais</h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: 0 }}>
              La procédure Campus France Maroc + visa consulaire est l&apos;une des plus variables selon la période de dépôt. Notre guide dédié détaille le calendrier réel semaine par semaine, les adresses exactes et les 3 pièges qui font perdre du temps :{' '}
              <Link href="/blog/visa-etudiant-france-maroc-2026" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}>
                Visa étudiant France Maroc : procédure et délais →
              </Link>
            </p>
          </section>

          {/* Documents spécifiques au Maroc */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Documents requis</h2>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Passeport valide (au moins 18 mois de validité restante recommandés)',
                'Baccalauréat marocain (relevé de notes + attestation de réussite)',
                'Relevés de notes de toutes les années post-bac (traduits en français si nécessaire)',
                'Attestation d\'inscription ou lettre d\'admission de l\'établissement français',
                'Justificatif de ressources : relevés bancaires 3 mois + attestation de prise en charge parentale',
                'Attestation de logement en France (si disponible)',
                'Assurance voyage couvrant la durée du visa (minimum 30 000 €)',
                'Photos d\'identité biométriques récentes',
                'Formulaire de demande de visa France-Visas (rempli en ligne)',
                'Reçu de paiement des frais de visa (50 €)',
              ].map((doc, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ color: 'var(--accent)', flexShrink: 0, fontWeight: 700 }}>→</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)' }}>{doc}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Calendrier */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Calendrier recommandé</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                { mois: 'Octobre–Novembre', action: 'Créer son compte Études en France (ouvert le 1er octobre), passer le TCF, préparer les candidatures en grandes écoles' },
                { mois: 'Décembre–Janvier', action: 'Soumettre et payer le dossier avant le 15 janvier 2027 (tous niveaux, licence comprise, date prolongée)' },
                { mois: 'Janvier–Mars', action: 'Vœux Parcoursup du 18 janvier au 11 mars, seulement pour les BTS, CPGE, DCG et certaines écoles' },
                { mois: 'Mars–Avril', action: 'Entretien Campus France (si requis), obtention admission définitive' },
                { mois: 'Avril–Mai', action: 'Déposer le dossier visa au consulat de Casablanca' },
                { mois: 'Juin', action: 'Obtention du visa (prévoir délai majoré en été)' },
                { mois: 'Juillet–Août', action: 'Recherche de logement, ouverture de compte bancaire en ligne' },
                { mois: 'Septembre', action: 'Arrivée en France, validation OFII dans les 3 mois' },
              ].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 20, padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--accent)', flexShrink: 0, width: 130 }}>{step.mois}</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.6 }}>{step.action}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Liens officiels */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Liens officiels</h2>
            <div className="lines-block">
              {[
                { label: 'Campus France Maroc', url: 'https://maroc.campusfrance.org' },
                { label: 'France-Visas — demande de visa en ligne', url: 'https://france-visas.gouv.fr' },
                { label: 'ANEF — validation VLS-TS et renouvellement titre de séjour', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' },
                { label: 'Service-Public.fr — toutes les démarches administratives', url: 'https://www.service-public.fr' },
                { label: 'CROUS — logement étudiant en France', url: 'https://www.crous.fr' },
                { label: 'Ameli.fr — Assurance Maladie étudiante', url: 'https://www.ameli.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="sc-link-blue"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 18px', background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 12, fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', fontWeight: 500, color: 'var(--ink)', textDecoration: 'none' }}
                                                >
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </section>

          {/* Checklist CTA */}
          <aside className="tool-cta" aria-label="Checklist d’arrivée">
            <p className="tool-cta-title">Ton arrivée, sans rien oublier</p>
            <p>32 démarches dans l’ordre, avant et après ton arrivée. Coche-les en ligne ou garde le PDF gratuit.</p>
            <div><Link className="tool-cta-main" href="/checklist" data-cta="checklist" data-cta-location="pays">Ouvrir la checklist</Link></div>
          </aside>

          <RelatedArticles articles={[
            { slug: 'visa-etudiant-france-tout-savoir-avant-partir', title: 'Visa étudiant France : tout ce qu\'il faut savoir avant de partir' },
            { slug: 'trouver-logement-france-depuis-etranger', title: 'Trouver un logement en France depuis l\'étranger' },
            { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget étudiant étranger en France 2026' },
            { slug: 'reforme-apl-etudiant-etranger-2026', title: 'Réforme APL 2026 : qui est concerné et comment vérifier ta situation' },
          ]} />
        </div>
        </div>
      </main>
    </>
  );
}
