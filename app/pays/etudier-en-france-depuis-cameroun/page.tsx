import type { Metadata } from 'next';
import Link from 'next/link';
import RelatedArticles from '@/components/blog/RelatedArticles';
import { MapPin, FileText } from 'lucide-react';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';
import { CampusFranceDeadlines } from '@/components/blog/CampusFranceCalendar';
import ToolCTA from '@/components/blog/ToolCTA';
import { CHECKLIST_COUNT } from '@/lib/data/arrival-checklist';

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
    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <td style={{ padding: '13px 0', fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.92)', paddingRight: 20, width: '45%' }}>{label}</td>
      <td style={{ padding: '13px 0', fontFamily: 'var(--font-dm-sans)', fontWeight: 600, fontSize: '0.875rem', color: '#fff', overflowWrap: 'anywhere' }}>{value}</td>
    </tr>
  );
}

export default function CamerounPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main style={{ paddingTop: 100, paddingBottom: 120, minHeight: '100vh' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 clamp(16px,2vw,32px)' }}>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40, flexWrap: 'wrap' }}>
            {[{ label: 'Accueil', href: '/' }, { label: 'Pays', href: '/pays' }, { label: 'Cameroun', href: null }].map((item, i, arr) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {item.href
                  ? <Link href={item.href} style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(77,143,255,0.92)', textDecoration: 'none' }}>{item.label}</Link>
                  : <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)' }}>{item.label}</span>
                }
                {i < arr.length - 1 && <span style={{ color: 'rgba(255,255,255,0.92)', fontSize: '0.6875rem' }}>›</span>}
              </span>
            ))}
          </nav>

          <div style={{ marginBottom: 56 }}>
            <div style={{ display: 'inline-flex', marginBottom: 16, padding: '5px 16px', border: '1px solid rgba(1,77,248,0.28)', borderRadius: 100, background: 'rgba(1,77,248,0.06)' }}>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(77,143,255,0.92)', display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={11} strokeWidth={2.5} /> Depuis le Cameroun</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(3rem,8vw,6.5rem)', lineHeight: 0.9, letterSpacing: '0.03em', color: '#fff', margin: '0 0 16px' }}>
              Étudier en France<br /><span style={{ color: 'rgba(255,255,255,0.88)' }}>depuis le Cameroun.</span>
            </h1>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '1rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.75, margin: 0, maxWidth: 580 }}>
              La date de la Licence 1 était le 15 décembre 2026. Pour la rentrée 2027, le BUT, les L2, L3, masters et écoles d&apos;ingénieurs restent ouverts jusqu&apos;au 1er février 2027. Avant de demander ton visa, tu passes par Campus France, à Yaoundé ou à Douala.
            </p>
          </div>

          {/* Dates limites Campus France (lib/data/campus-france-calendar.ts) */}
          <section style={{ marginBottom: 48 }}>
            <CampusFranceDeadlines country="cameroun" />
          </section>

          {/* Découverte des outils (sprint 8, chantier 3) : un seul encart, après les dates limites */}
          <section style={{ marginBottom: 48 }}>
            <ToolCTA tools={['calendrier', 'simulateur']} location="pays" />
          </section>

          <section style={{ marginBottom: 48 }}>
            <div style={{ display: 'inline-flex', marginBottom: 16, padding: '4px 14px', border: '1px solid rgba(77,143,255,0.22)', borderRadius: 100, background: 'rgba(77,143,255,0.05)' }}>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(77,143,255,0.92)' }}>Deux bureaux Campus France</span>
            </div>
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
            <div style={{ display: 'inline-flex', marginBottom: 16, padding: '4px 14px', border: '1px solid rgba(77,143,255,0.22)', borderRadius: 100, background: 'rgba(77,143,255,0.05)' }}>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(77,143,255,0.92)' }}>Ce qui reste ouvert</span>
            </div>
            <div style={{ padding: 24, background: 'rgba(77,143,255,0.04)', border: '1px solid rgba(77,143,255,0.15)', borderRadius: 16, marginBottom: 16 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.75, margin: 0 }}>
                <strong style={{ color: '#4d8fff' }}>Tu as étudié en anglais au secondaire :</strong> le TCF-DAP, sans expression orale, est obligatoire pour une Licence 1 (71 000 FCFA). Pour les autres niveaux, chaque établissement fixe le niveau de français demandé.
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
            <div style={{ display: 'inline-flex', marginBottom: 16, padding: '4px 14px', border: '1px solid rgba(77,143,255,0.22)', borderRadius: 100, background: 'rgba(77,143,255,0.05)' }}>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(77,143,255,0.92)' }}>Pièces du visa</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Formulaire et récépissé France-Visas, avec une photo d\'identité',
                'Passeport de moins de 10 ans, avec 2 pages vierges, valable 3 mois après la fin du visa',
                'Attestation Études en France et dernier diplôme obtenu',
                'Justificatif de ressources : 891,80 € par mois depuis le 1er décembre 2026',
                'Justificatif d\'hébergement ou lettre expliquant comment tu comptes te loger',
                'Assurance voyage et réservation de billet d\'avion',
              ].map((doc, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ color: '#4d8fff', flexShrink: 0, fontWeight: 700 }}>→</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.92)' }}>{doc}</span>
                </li>
              ))}
            </ul>
          </section>

          <section style={{ marginBottom: 48 }}>
            <div style={{ display: 'inline-flex', marginBottom: 16, padding: '4px 14px', border: '1px solid rgba(77,143,255,0.22)', borderRadius: 100, background: 'rgba(77,143,255,0.05)' }}>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(77,143,255,0.92)' }}>Liens officiels</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Campus France Cameroun', url: 'https://cameroun.campusfrance.org' },
                { label: 'France-Visas — demande de visa en ligne', url: 'https://france-visas.gouv.fr' },
                { label: 'ANEF — validation VLS-TS à l\'arrivée', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' },
                { label: 'Bourse Eiffel — Campus France', url: 'https://www.campusfrance.org/fr/eiffel' },
                { label: 'CROUS — logement étudiant', url: 'https://www.crous.fr' },
              ].map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, fontFamily: 'var(--font-dm-sans)', fontSize: '0.875rem', fontWeight: 500, color: 'rgba(255,255,255,0.92)', textDecoration: 'none' }}>
                  <span>{link.label}</span>
                  <span style={{ color: '#4d8fff', flexShrink: 0 }}>↗</span>
                </a>
              ))}
            </div>
          </section>

          <div style={{ margin: '0 0 40px', padding: 24, background: 'linear-gradient(135deg, rgba(1,77,248,0.12) 0%, rgba(1,4,16,0.95) 70%)', border: '1px solid rgba(1,77,248,0.25)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(77,143,255,0.92)', margin: '0 0 6px' }}>Ressource gratuite</p>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 500, fontSize: '0.95rem', color: '#fff', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 7 }}><FileText size={15} strokeWidth={2} color="#4d8fff" /> Checklist Complète Arrivée en France 2026</p>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.92)', margin: 0 }}>{CHECKLIST_COUNT} points essentiels avant et après ton arrivée — PDF gratuit</p>
            </div>
            <Link href="/checklist" data-cta="checklist" data-cta-location="pays" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', background: '#014DF8', borderRadius: 8, textDecoration: 'none', fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#fff', whiteSpace: 'nowrap', flexShrink: 0 }}>
              Télécharger PDF →
            </Link>
          </div>

          <RelatedArticles articles={[
            { slug: 'etudier-en-france-depuis-cameroun', title: 'Études en France depuis le Cameroun 2027 : dates, frais et visa' },
            { slug: 'bourses-etudes-etudiants-etrangers-france-2026', title: 'Bourses études étudiants étrangers France 2026' },
            { slug: 'droits-etudiant-etranger-france-guide-complet', title: 'Droits étudiant étranger en France' },
            { slug: 'reforme-apl-etudiant-etranger-2026', title: 'Réforme APL 2026 : qui est concerné et comment vérifier ta situation' },
          ]} />
        </div>
      </main>
    </>
  );
}
