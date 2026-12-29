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
  title: 'Étudier en France depuis la Tunisie : guide complet 2026',
  description: 'Tout savoir pour venir étudier en France depuis la Tunisie : Campus France Tunis, visa étudiant, délais réels, consulat et démarches à l\'arrivée.',
  alternates: { canonical: `${SITE_URL}/pays/etudier-en-france-depuis-tunisie` },
  openGraph: {
    title: 'Étudier en France depuis la Tunisie 2026 | Dalili',
    description: 'Guide complet Campus France Tunis, visa étudiant français, délais réels et démarches pour étudiants tunisiens.',
    url: `${SITE_URL}/pays/etudier-en-france-depuis-tunisie`,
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
    { '@type': 'ListItem', position: 3, name: 'Tunisie', item: `${SITE_URL}/pays/etudier-en-france-depuis-tunisie` },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Comment s\'inscrire à Campus France depuis la Tunisie ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour s\'inscrire à Campus France depuis la Tunisie, créez un compte sur la plateforme Études en France (etudesenfrance.diplomatie.gouv.fr). Pour la rentrée de septembre 2027, la date limite est le 8 janvier 2027 pour tous les niveaux. Les frais de dossier sont de 400 TND, à payer en ligne ou par carte à l\'Espace Campus France après avoir soumis le dossier. L\'entretien se passe à Tunis, Sousse ou Sfax, au plus tard le 15 mars 2027.',
      },
    },
    {
      '@type': 'Question',
      name: 'Quels documents faut-il pour le visa étudiant depuis la Tunisie ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour le visa étudiant France depuis la Tunisie, il faut : un passeport valide, l\'accord préalable d\'inscription visé par Campus France, le baccalauréat tunisien, les relevés de notes, une lettre d\'admission d\'un établissement français, des justificatifs de ressources, une assurance voyage et les frais de visa. Le rendez-vous chez TLScontact est fixé par l\'Espace Campus France.',
      },
    },
    {
      '@type': 'Question',
      name: 'Combien de temps dure la procédure Campus France Tunisie ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'La procédure Campus France Tunisie dure en général 6 à 10 semaines : 3 à 5 semaines pour le traitement du dossier et l\'entretien CEF, puis 3 à 5 semaines pour l\'instruction consulaire à Tunis. Les délais sont plus longs de juin à septembre.',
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

export default function TunisiePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Pays', href: '/pays' }, { label: 'Tunisie' }]}
          title={<>Étudier en France<br />depuis la Tunisie.</>}
          lead={<>Plus de 25 000 étudiants tunisiens sont inscrits dans des universités françaises. La Tunisie est en procédure CEF — Campus France Tunis est obligatoire avant le visa.</>}
          aside={<CountryPass country="tunisie" />}
        />
        <div className="day">
        <div className="day-inner">


          {/* Contacts essentiels */}
          {/* Dates limites Campus France (lib/data/campus-france-calendar.ts) */}
          <section style={{ marginBottom: 48 }}>
            <CampusFranceDeadlines country="tunisie" />
          </section>

          {/* Découverte des outils (sprint 8, chantier 3) : un seul encart, après les dates limites */}
          <section style={{ marginBottom: 48 }}>
            <ToolCTA tools={['calendrier', 'simulateur']} location="pays" />
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Contacts essentiels</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Campus France Tunis" value="20-22 avenue de Paris, 1080 Tunis — (+216) 31 325 220 — campusfrance.tunisie@institutfrancais-tunisie.com" />
                <Row label="Campus France Sousse" value="15 rue Hamed el Ghazali, 4002 Sousse — 73 200 660" />
                <Row label="Campus France Sfax" value="9 avenue Habib Bourguiba, 3000 Sfax — (+216) 74 224 745" />
                <Row label="Frais dossier CEF" value="400 TND, en ligne ou par carte à l'Espace Campus France (chèque suspendu)" />
                <Row label="Site officiel Campus France Tunisie" value="tunisie.campusfrance.org" />
                <Row label="Visa France (TLScontact)" value="fr.tlscontact.com/tn/tun/" />
              </tbody>
            </table>
          </section>

          {/* Délais réels */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Délais réels 2025–2026</h2>
            <div style={{ padding: 24, background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 16, marginBottom: 16 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: 0 }}>
                <strong style={{ color: 'var(--warn)' }}>⚠️ Attention :</strong> Le délai de traitement du visa étudiant depuis la Tunisie est de <strong style={{ color: 'var(--ink)' }}>15 à 45 jours via TLScontact</strong>. En période de pointe (juin–août), prévois jusqu&apos;à <strong style={{ color: 'var(--ink)' }}>9 à 19 semaines au total</strong> (CEF + visa). Commence les démarches 6 mois à l&apos;avance.
              </p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Dossier Campus France Tunis" value="2–5 semaines (délai convocation entretien inclus)" />
                <Row label="Traitement visa TLScontact" value="15 à 45 jours" />
                <Row label="Total moyen" value="9–19 semaines (2 à 5 mois)" />
                <Row label="Validation OFII à l'arrivée" value="Dans les 3 mois (en ligne : administration-etrangers-en-france.interieur.gouv.fr)" />
              </tbody>
            </table>
          </section>

          {/* Documents requis */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Documents requis</h2>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Baccalauréat tunisien (relevé de notes sessions 1 et 2 + attestation de réussite)',
                'Relevés de notes post-bac (toutes les années)',
                'Acte de naissance — traduit en français par traducteur assermenté',
                'Passeport valide (au moins 18 mois de validité restante)',
                'Lettre d\'admission de l\'établissement français',
                'Justificatifs de ressources (relevés bancaires 3 mois — 891,80 €/mois depuis le 1er décembre 2026, 877,50 €/mois d’août à novembre 2026, 615 €/mois avant août 2026)',
                'Accord préalable d\'inscription visé par Campus France',
                'Assurance voyage couvrant les 3 premiers mois',
                'Photos d\'identité biométriques récentes',
                'Formulaire de demande de visa France-Visas (en ligne)',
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
                { mois: 'Octobre–Nov.', action: 'Candidater aux masters et grandes écoles' },
                { mois: 'Déc.–Janvier', action: 'Soumettre, payer et déposer le dossier Études en France avant le 8 janvier 2027 (tous niveaux, date prolongée)' },
                { mois: 'Janv.–Mars', action: 'Vœux Parcoursup du 18 janvier au 11 mars, seulement pour les BTS, CPGE et certaines écoles' },
                { mois: 'Fév.–Mars', action: 'Entretien Campus France, au plus tard le 15 mars' },
                { mois: 'Avril–Mai', action: 'Choix définitif, puis visa : Campus France fixe le rendez-vous TLScontact' },
                { mois: 'Juin', action: 'Obtention visa (prévoir délais majorés en été)' },
                { mois: 'Juillet–Août', action: 'Logement, compte bancaire en ligne' },
                { mois: 'Septembre', action: 'Arrivée en France, valider OFII dans les 3 mois' },
              ].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 20, padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--accent)', flexShrink: 0, width: 100 }}>{step.mois}</span>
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
                { label: 'Campus France Tunisie', url: 'https://www.tunisie.campusfrance.org' },
                { label: 'France-Visas — demande de visa en ligne', url: 'https://france-visas.gouv.fr' },
                { label: 'TLScontact Tunis — rendez-vous visa', url: 'https://fr.tlscontact.com/tn/tun/' },
                { label: 'ANEF — validation VLS-TS à l\'arrivée', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' },
                { label: 'Service-Public.fr — toutes les démarches', url: 'https://www.service-public.fr' },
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
            { slug: 'etudier-en-france-depuis-tunisie', title: 'Étudier en France depuis la Tunisie : guide complet 2026' },
            { slug: 'visa-etudiant-france-tout-savoir-avant-partir', title: 'Visa étudiant France : tout ce qu\'il faut savoir' },
            { slug: 'ofii-validation-visa-etudiant-france-guide', title: 'OFII : validation du visa étudiant à l\'arrivée' },
            { slug: 'reforme-apl-etudiant-etranger-2026', title: 'Réforme APL 2026 : qui est concerné et comment vérifier ta situation' },
            { slug: 'logement-crous-etudiant-etranger-demande', title: 'Logement CROUS étudiant étranger : décrocher une chambre' },
            { slug: 'garant-logement-etudiant-etranger-france', title: 'Trouver un garant pour ton logement étudiant en France' },
            { slug: 'carte-vitale-etudiant-etranger-guide', title: 'Carte Vitale étudiant étranger : obtenir la sienne' },
          ]} />
        </div>
        </div>
      </main>
    </>
  );
}
