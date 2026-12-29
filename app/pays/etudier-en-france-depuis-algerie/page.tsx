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
  title: 'Étudier en France depuis l\'Algérie : guide complet 2026',
  description: 'Guide complet pour étudier en France depuis l\'Algérie : Campus France Algérie, visa étudiant, délais officiels, Accords de 1968, documents requis et démarches.',
  alternates: { canonical: `${SITE_URL}/pays/etudier-en-france-depuis-algerie` },
  openGraph: {
    title: 'Étudier en France depuis l\'Algérie 2026 | Dalili',
    description: 'Campus France Algérie, visa, délais officiels et démarches pour les étudiants algériens en France.',
    url: `${SITE_URL}/pays/etudier-en-france-depuis-algerie`,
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
    { '@type': 'ListItem', position: 3, name: 'Algérie', item: `${SITE_URL}/pays/etudier-en-france-depuis-algerie` },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Comment s\'inscrire à Campus France depuis l\'Algérie ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour s\'inscrire à Campus France depuis l\'Algérie, passez d\'abord un test de français (B1 minimum, une convocation n\'est pas acceptée), puis créez votre dossier Études en France. Pour la rentrée de septembre 2027, la date limite est le 15 janvier 2027 pour tous les niveaux (date reportée par Campus France Algérie le 15 décembre 2026). Les frais se paient en ligne dans les 48 heures après la soumission : 20 000 DZD, avec un tarif réduit ou la gratuité pour certains profils. L\'entretien a lieu en présentiel dans l\'un des 5 Espaces Campus France (Alger, Oran, Constantine, Annaba, Tlemcen), au plus tard le 31 mars 2027.',
      },
    },
    {
      '@type': 'Question',
      name: 'Quels documents faut-il pour le visa étudiant depuis l\'Algérie ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pour le visa étudiant France depuis l\'Algérie, il faut : un passeport valide, l\'email de fin de procédure Campus France, l\'attestation de préinscription, un justificatif d\'hébergement, des justificatifs de ressources (891,80 € par mois) et deux photos. Les frais de visa sont de 50 €, plus l\'équivalent de 29 € de service. Le dossier se dépose chez Capago, à Alger, Oran, Annaba ou Constantine.',
      },
    },
    {
      '@type': 'Question',
      name: 'Combien de temps dure la procédure visa étudiant depuis l\'Algérie ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Il faut presque un an entre la candidature et la rentrée : dossier avant le 15 janvier 2027, entretien au plus tard le 31 mars, réponses jusqu\'au 14 mai. Pour le visa, France-Visas annonce environ 1 mois pour obtenir un rendez-vous, parfois plus de juin à novembre, et conseille 1 mois entre le dépôt et le départ.',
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

export default function AlgeriePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Pays', href: '/pays' }, { label: 'Algérie' }]}
          title={<>Étudier en France<br />depuis l&apos;Algérie.</>}
          lead={<>L&apos;Algérie envoie chaque année des dizaines de milliers d&apos;étudiants en France. La procédure est spécifique aux ressortissants algériens — les Accords de 1968 changent plusieurs règles. Voici ce que vous devez vraiment savoir.</>}
          aside={<CountryPass country="algerie" />}
        />
        <div className="day">
        <div className="day-inner">


          {/* Accords 1968 — bloc spécifique */}
          {/* Dates limites Campus France (lib/data/campus-france-calendar.ts) */}
          <section style={{ marginBottom: 48 }}>
            <CampusFranceDeadlines country="algerie" />
          </section>

          {/* Découverte des outils (sprint 8, chantier 3) : un seul encart, après les dates limites */}
          <section style={{ marginBottom: 48 }}>
            <ToolCTA tools={['calendrier', 'simulateur']} location="pays" />
          </section>

          <section style={{ marginBottom: 48 }}>
            <div style={{ padding: 24, background: 'var(--tint)', border: '1px solid var(--line)', borderRadius: 16 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--accent)', marginBottom: 8 }}>Accords franco-algériens de 1968</p>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: 0 }}>
                Les ressortissants algériens ne sont pas soumis au droit commun des étrangers en France. Ils bénéficient du régime des Accords de 1968 pour le titre de séjour : sauf mention contraire sur votre visa, vous devez demander en ligne un <strong style={{ color: 'var(--ink)' }}>certificat de résidence « étudiant »</strong> à votre arrivée (150 € pour la première délivrance, service-public.gouv.fr, fiche F2215).
              </p>
            </div>
          </section>

          {/* Contacts essentiels */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Campus France Algérie</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <Row label="Espace Campus France d'Alger" value="1 rue de Tripoli, Hussein Dey, Alger" />
                <Row label="Autres Espaces Campus France" value="Oran, Constantine, Annaba, Tlemcen (antennes de l'Institut français)" />
                <Row label="Ambassade de France à Alger" value="25 chemin Abdelkader Gadouche, Hydra, Alger" />
                <Row label="Consulat de France à Oran" value="8 rue Lotfi, Oran" />
                <Row label="Capago (dépôt du visa)" value="Alger, Oran, Annaba, Constantine — fr-dz.capago.eu" />
                <Row label="Site Campus France Algérie" value="algerie.campusfrance.org" />
              </tbody>
            </table>
          </section>

          {/* Délais réels */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Procédure et délais</h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: 0 }}>
              Le visa se dépose chez Capago, après l&apos;email de fin de procédure Campus France. Notre guide détaille les pièces, les frais, les adresses et les délais officiels :{' '}
              <Link href="/blog/visa-etudiant-france-algerie-2026" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}>
                Dossier visa étudiant France Algérie : procédure et délais →
              </Link>
            </p>
          </section>

          {/* Documents */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Documents requis</h2>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Passeport valide, avec la copie des 5 premières pages',
                'Baccalauréat algérien (relevé de notes officiel + attestation)',
                'Relevés de notes de toutes les années post-bac',
                'Attestation de français, B1 minimum, avant de soumettre le dossier Campus France',
                'Email de fin de procédure Campus France',
                'Attestation d\'admission ou d\'inscription dans un établissement français',
                'Justificatif de ressources : 891,80 €/mois minimum depuis le 1er décembre 2026, 877,50 €/mois d’août à novembre 2026, 615 €/mois avant août 2026 (relevés bancaires ou attestation de prise en charge)',
                'Justificatif de logement (CROUS, bail, attestation d\'hébergement)',
                'Formulaire France-Visas (rempli en ligne avant le rendez-vous Capago)',
                'Frais de visa (50 €) et service Capago (équivalent de 29 €)',
                '2 photos d\'identité aux normes OACI',
                'Extrait d\'acte de naissance avec filiation, traduit : pour le certificat de résidence en France',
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
                { mois: 'Octobre–Novembre', action: 'Créer son compte Études en France sur algerie.campusfrance.org et compléter le dossier (plateforme ouverte le 1er octobre)' },
                { mois: 'Décembre–Janvier', action: 'Soumettre le dossier avant le 15 janvier 2027 (tous niveaux, date reportée), puis payer les frais dans les 48 heures' },
                { mois: 'Janvier–Mars', action: 'Entretien Campus France en présentiel, au plus tard le 31 mars (aucun retard toléré)' },
                { mois: 'Avril–Mai', action: 'Réponses des établissements (jusqu\'au 14 mai), puis choix définitif au plus tôt' },
                { mois: 'Mai–Juin', action: 'Email de fin de procédure Campus France, puis rendez-vous Capago' },
                { mois: 'Juin–Juillet', action: 'Dépôt du dossier de visa, au moins un mois avant le départ' },
                { mois: 'Juillet–Août', action: 'Recherche logement (CROUS, Studapart), ouverture compte bancaire en ligne' },
                { mois: 'Septembre', action: 'Arrivée en France, demander le certificat de résidence « étudiant » en ligne' },
              ].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 20, padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--accent)', flexShrink: 0, width: 130 }}>{step.mois}</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.6 }}>{step.action}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Restriction de travail — spécifique Algérie */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">⚠️ Point important — Droit au travail</h2>
            <div style={{ padding: 24, background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.18)', borderRadius: 16 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)', lineHeight: 1.75, margin: 0 }}>
                Les étudiants algériens ont un droit au travail limité à 50% du temps légal (contre 60% pour la plupart des autres nationalités), en vertu de la convention bilatérale franco-algérienne de 1968. Le détail exact en heures et l&apos;impact sur ton budget mensuel sont expliqués dans notre guide visa :{' '}
                <Link href="/blog/visa-etudiant-france-algerie-2026" style={{ color: 'var(--ink)', fontWeight: 700, textDecoration: 'underline' }}>
                  Restriction de travail des étudiants algériens →
                </Link>
              </p>
            </div>
          </section>

          {/* Liens officiels */}
          <section style={{ marginBottom: 48 }}>
            <h2 className="page-h2">Liens officiels</h2>
            <div className="lines-block">
              {[
                { label: 'Campus France Algérie', url: 'https://algerie.campusfrance.org' },
                { label: 'France-Visas — demande de visa en ligne', url: 'https://france-visas.gouv.fr' },
                { label: 'Capago Algérie — rendez-vous de visa', url: 'https://fr-dz.capago.eu/' },
                { label: 'ANEF — demande de certificat de résidence', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' },
                { label: 'Service-Public.fr — toutes les démarches', url: 'https://www.service-public.fr' },
                { label: 'CROUS — logement étudiant en France', url: 'https://www.crous.fr' },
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
            { slug: 'visa-etudiant-france-algerie-2026', title: 'Visa étudiant France depuis l\'Algérie : guide complet 2026' },
            { slug: 'visa-etudiant-france-tout-savoir-avant-partir', title: 'Visa étudiant France : tout ce qu\'il faut savoir avant de partir' },
            { slug: 'trouver-logement-france-depuis-etranger', title: 'Trouver un logement en France depuis l\'étranger' },
            { slug: 'reforme-apl-etudiant-etranger-2026', title: 'Réforme APL 2026 : qui est concerné et comment vérifier ta situation' },
          ]} />
        </div>
        </div>
      </main>
    </>
  );
}
