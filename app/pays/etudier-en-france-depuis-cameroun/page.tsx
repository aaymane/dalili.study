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
  title: 'Étudier en France depuis le Cameroun : guide rentrée 2027',
  description: 'Rentrée 2027 depuis le Cameroun : formations encore ouvertes, dates Campus France, 101 000 FCFA de frais, test de français et pièces du visa.',
  alternates: { canonical: `${SITE_URL}/pays/etudier-en-france-depuis-cameroun` },
  openGraph: {
    title: 'Étudier en France depuis le Cameroun 2027 | Dalili',
    description: 'Ce qui reste ouvert pour la rentrée 2027, contacts de Yaoundé et Douala, frais, test de français et visa.',
    url: `${SITE_URL}/pays/etudier-en-france-depuis-cameroun`,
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
    { '@type': 'ListItem', position: 3, name: 'Cameroun', item: `${SITE_URL}/pays/etudier-en-france-depuis-cameroun` },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Comment s\'inscrire à Campus France depuis le Cameroun ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour s\'inscrire à Campus France depuis le Cameroun, crée un seul dossier sur etudesenfrance.diplomatie.gouv.fr, choisis tes formations, demande l\'autorisation de paiement, règle 101 000 FCFA chez TLScontact, puis soumets ton dossier et passe l\'entretien. Pour la rentrée 2027, la date limite est le 1er février 2027 pour le BUT, les L2, L3, licences professionnelles, masters et diplômes d\'ingénieur ; elle était le 15 décembre 2026 pour la Licence 1 et l\'architecture.',
      },
    },
    {
      '@type': 'Question',
      name: 'Quels documents faut-il pour le visa étudiant depuis le Cameroun ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour le visa étudiant France depuis le Cameroun, il faut : le formulaire et le récépissé France-Visas, une photo, un passeport valable 3 mois après la fin du visa, l\'attestation Études en France, le dernier diplôme, un justificatif de ressources (891,80 € par mois), un justificatif d\'hébergement, une assurance voyage et une réservation de billet d\'avion. Le visa coûte 50 € avec la procédure Études en France, plus 41 € de service TLScontact.',
      },
    },
    {
      '@type': 'Question',
      name: 'Combien de temps dure la procédure Campus France Cameroun ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Compte presque un an. Pour la rentrée de septembre 2027, les dossiers ouvrent le 1er octobre 2026, les entretiens ont lieu jusqu\'au 1er mars 2027, les établissements répondent jusqu\'au 30 avril et tu confirmes ton choix au plus tard le 31 mai. Le visa vient ensuite : dépose ta demande au moins 1 mois avant le départ.',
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

export default function CamerounPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Pays', href: '/pays' }, { label: 'Cameroun' }]}
          title={<>Étudier en France<br />depuis le Cameroun.</>}
          lead={<>La date de la Licence 1 était le 15 décembre 2026. Pour la rentrée 2027, le BUT, les L2, L3, masters et écoles d&apos;ingénieurs restent ouverts jusqu&apos;au 1er février 2027. Avant de demander ton visa, tu passes par Campus France, à Yaoundé ou à Douala.</>}
          aside={<CountryPass country="cameroun" />}
        />
        <div className="day">
        <div className="day-inner">


          {/* Dates limites Campus France (lib/data/campus-france-calendar.ts) */}
          <section style={{ marginBottom: 48 }}>
            <CampusFranceDeadlines country="cameroun" />
          </section>

          {/* Découverte des outils (sprint 8, chantier 3) : un seul encart, après les dates limites */}
          <section style={{ marginBottom: 48 }}>
            <ToolCTA tools={['calendrier', 'simulateur']} location="pays" />
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Deux bureaux Campus France</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Yaoundé" value="Institut français, 140 avenue du Président Ahmadou Ahidjo, campusfrance.yde@ifcameroun.com" />
                <Row label="Douala" value="Institut français, 61 bis bd de la Liberté, Akwa, campusfrance.dla@ifcameroun.com" />
                <Row label="Téléphone" value="686 133 333, du lundi au vendredi, 8 h à 15 h" />
                <Row label="Frais de procédure" value="101 000 FCFA (85 000 + 16 000 de service TLScontact), non remboursables" />
                <Row label="Dépôt du visa" value="TLScontact à Yaoundé, Douala ou Garoua" />
              </tbody>
            </table>
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Ce qui reste ouvert</h2>
            <div style={{ padding: 24, background: 'var(--tint)', border: '1px solid var(--line)', borderRadius: 16, marginBottom: 16 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: 0 }}>
                <strong style={{ color: 'var(--accent)' }}>Tu as étudié en anglais au secondaire :</strong> le TCF-DAP, sans expression orale, est obligatoire pour une Licence 1 (71 000 FCFA). Pour les autres niveaux, chaque établissement fixe le niveau de français demandé.
              </p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="BUT, L2, L3, licence pro, master, ingénieur" value="Études en France, avant le 1er février 2027" />
                <Row label="BTS, CPGE, DCG" value="Parcoursup, du 18 janvier au 1er avril 2027" />
                <Row label="Art, design, musique, mode, 3D" value="CampusArt, jusqu'au 28 février 2027" />
                <Row label="Licence 1, architecture" value="Date limite passée (15 décembre 2026) : écris à Campus France" />
              </tbody>
            </table>
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Pièces du visa</h2>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Formulaire et récépissé France-Visas, avec une photo d\'identité',
                'Passeport de moins de 10 ans, avec 2 pages vierges, valable 3 mois après la fin du visa',
                'Attestation Études en France et dernier diplôme obtenu',
                'Justificatif de ressources : 891,80 € par mois depuis le 1er décembre 2026',
                'Justificatif d\'hébergement ou lettre expliquant comment tu comptes te loger',
                'Assurance voyage et réservation de billet d\'avion',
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
                { label: 'Campus France Cameroun', url: 'https://cameroun.campusfrance.org' },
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
            { slug: 'etudier-en-france-depuis-cameroun', title: 'Études en France depuis le Cameroun 2027 : dates, frais et visa' },
            { slug: 'bourses-etudes-etudiants-etrangers-france-2026', title: 'Bourses études étudiants étrangers France 2026' },
            { slug: 'droits-etudiant-etranger-france-guide-complet', title: 'Droits étudiant étranger en France' },
            { slug: 'reforme-apl-etudiant-etranger-2026', title: 'Réforme APL 2026 : qui est concerné et comment vérifier ta situation' },
          ]} />
        </div>
        </div>
      </main>
    </>
  );
}
