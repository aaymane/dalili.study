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
  title: 'Étudier en France depuis la Côte d\'Ivoire : guide rentrée 2027',
  description: 'Rentrée 2027 depuis la Côte d\'Ivoire : dates Campus France, bureaux d\'Abidjan et de Bouaké, 80 000 FCFA de frais, visa chez VFS et bourses.',
  alternates: { canonical: `${SITE_URL}/pays/etudier-en-france-depuis-cote-ivoire` },
  openGraph: {
    title: 'Étudier en France depuis la Côte d\'Ivoire 2027 | Dalili',
    description: 'Dates, bureaux Campus France, frais, visa et bourses pour les étudiants ivoiriens.',
    url: `${SITE_URL}/pays/etudier-en-france-depuis-cote-ivoire`,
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
    { '@type': 'ListItem', position: 3, name: 'Côte d\'Ivoire', item: `${SITE_URL}/pays/etudier-en-france-depuis-cote-ivoire` },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Comment s\'inscrire à Campus France depuis la Côte d\'Ivoire ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Crée ton compte Études en France depuis ivoire.campusfrance.org, choisis tes formations et soumets ton dossier. Après l\'autorisation de paiement, règle 80 000 FCFA en agence Société Générale Côte d\'Ivoire. Passe ensuite l\'entretien à Abidjan ou à Bouaké. Les dates 2027 ne sont pas publiées au 28 décembre 2026 : dépose sans attendre.',
      },
    },
    {
      '@type': 'Question',
      name: 'Quels documents faut-il pour le visa étudiant depuis la Côte d\'Ivoire ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Il faut en général : le formulaire et le récépissé France-Visas, une photo, un passeport valable 3 mois après la fin du visa, l\'attestation Campus France, le dernier diplôme, un justificatif de ressources (891,80 € par mois) et un justificatif d\'hébergement. La liste exacte s\'affiche sur France-Visas. Le visa coûte 50 €, plus 19 000 FCFA de service VFS Global.',
      },
    },
    {
      '@type': 'Question',
      name: 'Combien de temps dure la procédure Campus France Côte d\'Ivoire ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'De plusieurs mois à presque un an. L\'an dernier, les dossiers ouvraient le 1er octobre et les établissements répondaient au plus tard le 30 avril. Pour le visa, France-Visas demande de prévoir au moins 1 mois entre le dépôt et le départ.',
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

export default function CoteIvoirePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Pays', href: '/pays' }, { label: 'Côte d’Ivoire' }]}
          title={<>Étudier en France<br />depuis la Côte d&apos;Ivoire.</>}
          lead={<>Campus France Côte d&apos;Ivoire n&apos;a pas encore publié ses dates 2027 : dépose ton dossier sans attendre. Tu peux passer l&apos;entretien à Abidjan ou à Bouaké, puis demander ton visa chez VFS Global.</>}
          aside={<CountryPass country="cote-ivoire" />}
        />
        <div className="day">
        <div className="day-inner">


          {/* Dates limites Campus France (lib/data/campus-france-calendar.ts) */}
          <section style={{ marginBottom: 48 }}>
            <CampusFranceDeadlines country="cote-ivoire" />
          </section>

          {/* Découverte des outils (sprint 8, chantier 3) : un seul encart, après les dates limites */}
          <section style={{ marginBottom: 48 }}>
            <ToolCTA tools={['calendrier', 'simulateur']} location="pays" />
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Contacts essentiels</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Campus France Abidjan" value="7 rue des Bougainvilliers, Cocody-Danga — +225 27 22 54 87 50" />
                <Row label="Campus France Bouaké" value="Université Alassane Ouattara, Campus 1 — +225 07 88 79 89 54" />
                <Row label="Email" value="campusfrance@institutfrancais.ci" />
                <Row label="Frais de dossier" value="80 000 FCFA en agence Société Générale, non remboursables" />
                <Row label="Dépôt du visa" value="VFS Global, centre commercial HLM, rue des Carrossiers, Zone 3, Abidjan" />
                <Row label="Frais de visa" value="50 €, plus 19 000 FCFA de service VFS" />
              </tbody>
            </table>
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Repères de la rentrée 2026</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Licence 1, architecture" value="6 décembre 2025" />
                <Row label="BUT, L2, L3, masters" value="22 janvier 2026" />
                <Row label="Rendez-vous d'entretien" value="6 mars 2026" />
                <Row label="Choix définitif" value="31 mai 2026" />
              </tbody>
            </table>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: '16px 0 0' }}>
              Ces dates sont celles de l&apos;an dernier. Celles de 2027 n&apos;étaient pas publiées au 28 décembre 2026. Détail des étapes et des pièces :{' '}
              <Link href="/blog/etudier-en-france-depuis-cote-ivoire" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}>
                guide Côte d&apos;Ivoire →
              </Link>
            </p>
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Pièces du visa</h2>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Formulaire et récépissé France-Visas, avec une photo d\'identité',
                'Passeport de moins de 10 ans, avec 2 pages vierges, valable 3 mois après la fin du visa',
                'Attestation Campus France, quittance de paiement et dernier diplôme',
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

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Liens officiels</h2>
            <div className="lines-block">
              {[
                { label: 'Campus France Côte d\'Ivoire', url: 'https://www.ivoire.campusfrance.org' },
                { label: 'France-Visas — demande de visa en ligne', url: 'https://france-visas.gouv.fr' },
                { label: 'ANEF — validation VLS-TS à l\'arrivée', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' },
                { label: 'Bourse Eiffel — Campus France', url: 'https://www.campusfrance.org/fr/eiffel' },
                { label: 'CROUS — logement étudiant', url: 'https://www.crous.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </section>

          <aside className="tool-cta" aria-label="Checklist d’arrivée">
            <p className="tool-cta-title">Ton arrivée, sans rien oublier</p>
            <p>32 démarches dans l’ordre, avant et après ton arrivée. Coche-les en ligne ou garde le PDF gratuit.</p>
            <div><Link className="tool-cta-main" href="/checklist" data-cta="checklist" data-cta-location="pays">Ouvrir la checklist</Link></div>
          </aside>

          <RelatedArticles articles={[
            { slug: 'etudier-en-france-depuis-cote-ivoire', title: 'Côte d\'Ivoire 2027 : dates, frais, pièces et visa' },
            { slug: 'bourses-etudes-etudiants-etrangers-france-2026', title: 'Bourses études étudiants étrangers France 2026' },
            { slug: 'reforme-apl-etudiant-etranger-2026', title: 'Réforme APL 2026 : qui est concerné et comment vérifier ta situation' },
          ]} />
        </div>
        </div>
      </main>
    </>
  );
}
