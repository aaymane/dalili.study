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
  title: 'Étudier en France depuis le Sénégal : guide rentrée 2027',
  description: 'Rentrée 2027 depuis le Sénégal : dates Campus France, qui peut candidater, 85 000 FCFA de frais, dépôt du visa chez VFS à Dakar et bourses.',
  alternates: { canonical: `${SITE_URL}/pays/etudier-en-france-depuis-senegal` },
  openGraph: {
    title: 'Étudier en France depuis le Sénégal 2027 | Dalili',
    description: 'Dates Campus France, conditions, frais, visa et bourses pour les étudiants sénégalais.',
    url: `${SITE_URL}/pays/etudier-en-france-depuis-senegal`,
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
    { '@type': 'ListItem', position: 3, name: 'Sénégal', item: `${SITE_URL}/pays/etudier-en-france-depuis-senegal` },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Comment s\'inscrire à Campus France depuis le Sénégal ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour s\'inscrire à Campus France depuis le Sénégal, crée ton dossier sur etudesenfrance.diplomatie.gouv.fr, choisis 1 à 7 formations connectées et soumets-le. Campus France Sénégal annonce une clôture au 15 janvier 2027 sur sa page la plus récente, mais son calendrier affiche encore le 15 décembre 2026 : dépose sans attendre. Les frais de 85 000 FCFA se paient en agence SUNU Bank, après la demande de paiement. L\'entretien, s\'il est demandé, a lieu à Dakar, Saint-Louis, Kaolack ou Ziguinchor.',
      },
    },
    {
      '@type': 'Question',
      name: 'Quels documents faut-il pour le visa étudiant depuis le Sénégal ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour le visa étudiant France depuis le Sénégal, il faut en général : le formulaire et le récépissé France-Visas, une photo, un passeport valable 3 mois après la fin du visa, l\'accord préalable d\'inscription de Campus France, le dernier diplôme, un justificatif de ressources (891,80 € par mois) et un justificatif d\'hébergement. La liste exacte est donnée par France-Visas à la fin de la demande. Le visa coûte 50 €, plus 15 000 FCFA de service VFS Global.',
      },
    },
    {
      '@type': 'Question',
      name: 'Combien de temps dure la procédure Campus France Sénégal ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'De plusieurs mois à presque un an. Pour la rentrée de septembre 2027, les dossiers ouvrent le 1er octobre 2026, tu confirmes ton choix au plus tard le 31 mai 2027 et la campagne visa va du 15 mai au 27 août 2027. France-Visas conseille de déposer ta demande au moins 1 mois avant le départ.',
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

export default function SenegalPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Pays', href: '/pays' }, { label: 'Sénégal' }]}
          title={<>Étudier en France<br />depuis le Sénégal.</>}
          lead={<>Pour la rentrée 2027, Campus France Sénégal annonce une clôture au 15 janvier sur sa page la plus récente. Son calendrier affiche encore le 15 décembre : dépose ton dossier sans attendre. Le visa se demande ensuite chez VFS Global, à Dakar.</>}
          aside={<CountryPass country="senegal" />}
        />
        <div className="day">
        <div className="day-inner">


          {/* Contacts essentiels */}
          {/* Dates limites Campus France (lib/data/campus-france-calendar.ts) */}
          <section style={{ marginBottom: 48 }}>
            <CampusFranceDeadlines country="senegal" />
          </section>

          {/* Découverte des outils (sprint 8, chantier 3) : un seul encart, après les dates limites */}
          <section style={{ marginBottom: 48 }}>
            <ToolCTA tools={['calendrier', 'simulateur']} location="pays" />
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Contacts essentiels</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Campus France Dakar" value="Km 1, avenue Cheikh Anta Diop, en face du commissariat du 4e arrondissement" />
                <Row label="Autres antennes" value="Saint-Louis, Kaolack et Ziguinchor" />
                <Row label="Frais de dossier" value="85 000 FCFA en agence SUNU Bank, non remboursables" />
                <Row label="Dépôt du visa" value="VFS Global, immeuble ATRYUM, Km 8, route de Ouakam, Dakar" />
                <Row label="Téléphone VFS" value="+221 33 860 60 06" />
                <Row label="Frais de visa" value="50 €, plus 15 000 FCFA de service VFS" />
              </tbody>
            </table>
          </section>

          {/* Conditions officielles */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Qui peut candidater</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Bac 2026 ou 2027, une reprise au plus" value="1re année" />
                <Row label="BTS, DUT ou DISEP terminé" value="3e année" />
                <Row label="Licence terminée" value="Master" />
                <Row label="En L2 cette année" value="Non éligible, sauf échange entre universités" />
                <Row label="Études dans le privé au Sénégal" value="Formation accréditée par l'ANAQ-Sup obligatoire" />
              </tbody>
            </table>
          </section>

          {/* Bourses */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Bourses pour étudiants sénégalais</h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: 0 }}>
              Les bourses de master France-Sénégal sont ouvertes jusqu&apos;au 29 janvier 2027 à 12 h GMT. Il existe aussi la bourse Eiffel et la bourse de l&apos;État sénégalais. Conditions et montants :{' '}
              <Link href="/blog/bourses-etudiants-senegalais-france-2026" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}>
                Bourses pour étudiants sénégalais →
              </Link>
            </p>
          </section>

          {/* Documents */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Pièces du visa</h2>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Formulaire et récépissé France-Visas, avec une photo d\'identité',
                'Passeport de moins de 10 ans, avec 2 pages vierges, valable 3 mois après la fin du visa',
                'Accord préalable d\'inscription de Campus France et dernier diplôme',
                'Justificatif de ressources : 891,80 € par mois depuis le 1er décembre 2026',
                'Justificatif d\'hébergement ou lettre expliquant comment tu comptes te loger',
                'Les autres pièces de ta liste France-Visas, donnée à la fin de ta demande',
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
            <h2 className="page-h2">Calendrier de la rentrée 2027</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                { mois: '15 janvier', action: 'Clôture des formations connectées selon la page la plus récente (à confirmer), paiement jusqu\'au 20 janvier' },
                { mois: '29 janvier', action: 'Clôture des bourses de master France-Sénégal, à 12 h GMT' },
                { mois: '1er avril', action: 'Ouverture des dossiers pour les formations non connectées, jusqu\'au 15 juillet' },
                { mois: '31 mai', action: 'Dernier jour pour confirmer ton choix de formation' },
                { mois: '15 mai – 27 août', action: 'Campagne visa étudiant, dépôt chez VFS Global à Dakar' },
                { mois: 'Septembre', action: 'Arrivée en France, puis validation du visa en ligne dans les 3 mois' },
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
                { label: 'Campus France Sénégal', url: 'https://senegal.campusfrance.org' },
                { label: 'France-Visas — demande de visa étudiant', url: 'https://france-visas.gouv.fr' },
                { label: 'ANEF — validation VLS-TS à l\'arrivée en France', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' },
                { label: 'Campus France — Bourses Eiffel', url: 'https://www.campusfrance.org/fr/eiffel' },
                { label: 'Service-Public.fr', url: 'https://www.service-public.fr' },
                { label: 'CROUS — logement étudiant', url: 'https://www.crous.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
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
            { slug: 'visa-etudiant-france-senegal-2026', title: 'Visa étudiant depuis le Sénégal 2027 : dossier, frais, VFS' },
            { slug: 'campusfrance-senegal-guide-inscription-dakar', title: 'Campus France Sénégal 2027 : dates, frais, éligibilité' },
            { slug: 'visa-etudiant-france-tout-savoir-avant-partir', title: 'Visa étudiant France : tout ce qu\'il faut savoir avant de partir' },
            { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget étudiant étranger en France 2026' },
            { slug: 'reforme-apl-etudiant-etranger-2026', title: 'Réforme APL 2026 : qui est concerné et comment vérifier ta situation' },
          ]} />
        </div>
        </div>
      </main>
    </>
  );
}
