import type { Metadata } from 'next';
import Link from 'next/link';
import { Plane, Home, ClipboardList, CreditCard, Banknote, BookOpen, MapPin } from 'lucide-react';
import PageTop from '@/components/PageTop';
import QaList from '@/components/QaList';
import ChecklistBoard from '@/components/checklist/ChecklistBoard';
import DownloadBtn from '@/components/checklist/DownloadBtn';
import { CHECKLIST_COUNT, CHECKLIST_PHASES, CHECKLIST_VERIFIED_AT } from '@/lib/data/arrival-checklist';
import { formatDateFr } from '@/lib/data/campus-france-calendar';
import { organizationRef } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

export const metadata: Metadata = {
  title: 'Checklist arrivée en France 2026 — PDF gratuit étudiant international',
  description:
    `Télécharge la checklist de ton arrivée en France : ${CHECKLIST_COUNT} démarches dans l'ordre, du visa à la carte Vitale. PDF gratuit, vérifié le ${formatDateFr(CHECKLIST_VERIFIED_AT)}.`,
  alternates: { canonical: `${SITE_URL}/checklist` },
  openGraph: {
    title: 'Checklist arrivée en France 2026 — PDF gratuit | Dalili',
    description:
      `La checklist complète pour les étudiants internationaux en France : ${CHECKLIST_COUNT} démarches essentielles organisées en 3 étapes. PDF gratuit, imprimable, partageable.`,
    url: `${SITE_URL}/checklist`,
    siteName: 'Dalili',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Checklist arrivée en France 2026 — PDF gratuit | Dalili',
    description:
      `${CHECKLIST_COUNT} démarches essentielles pour ton arrivée en France. Visa, CAF, Ameli, banque, logement. PDF gratuit.`,
  },
};

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Checklist arrivée en France', item: `${SITE_URL}/checklist` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Checklist Arrivée en France 2026',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    description:
      `Checklist PDF complète pour les étudiants internationaux arrivant en France. ${CHECKLIST_COUNT} démarches essentielles en 3 phases : avant le départ, à l'arrivée, dans les 3 premiers mois.`,
    url: `${SITE_URL}/checklist`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    author: organizationRef,
    dateModified: CHECKLIST_VERIFIED_AT,
    inLanguage: 'fr',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: "Qu'est-ce que la checklist arrivée en France ?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: `La checklist arrivée en France de Dalili est un PDF gratuit de 3 pages qui liste les ${CHECKLIST_COUNT} démarches essentielles pour les étudiants internationaux : préparation avant le départ (Campus France, visa VLS-TS, logement), démarches à l'arrivée (validation ANEF, Assurance Maladie, CAF) et suivi dans les 3 premiers mois (Carte Vitale, OFII, titre de séjour).`,
        },
      },
      {
        '@type': 'Question',
        name: 'La checklist est-elle gratuite ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Oui, entièrement gratuite. Tu peux la télécharger, l'imprimer et la partager librement. Elle est mise à jour régulièrement.",
        },
      },
      {
        '@type': 'Question',
        name: "Qu'est-ce que la validation VLS-TS sur ANEF ?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "La validation VLS-TS est une démarche obligatoire à effectuer dans les 3 mois suivant ton arrivée en France sur le site administration-etrangers-en-france.interieur.gouv.fr. Sans cette validation, ton visa n'est plus valable comme titre de séjour. Elle coûte 100 € depuis le 1er mai 2026 (service-public.gouv.fr).",
        },
      },
      {
        '@type': 'Question',
        name: 'Quand faut-il faire la demande CAF en France ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: "D'abord, vérifie ton éligibilité : depuis le 1er juillet 2026, un étudiant hors UE/EEE/Suisse doit être boursier sur critères sociaux, apprenti, en contrat de professionnalisation ou salarié pour avoir droit à l'APL. Si c'est ton cas, fais la demande sur caf.fr dès le premier jour dans ton logement — l'aide n'est pas rétroactive au-delà de la date de dépôt.",
        },
      },
      {
        '@type': 'Question',
        name: 'Combien de temps pour recevoir la Carte Vitale ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Il n'y a pas de délai garanti. Après ton inscription sur etudiant-etranger.ameli.fr, tu reçois d'abord un numéro provisoire avec une attestation de droits. Quand ton numéro devient définitif, tu crées ton compte ameli et tu commandes ta carte Vitale. En attendant, présente ton attestation : le professionnel de santé te remet une feuille de soins à envoyer à ta CPAM.",
        },
      },
    ],
  },
];

// Icône et couleur de chaque phase ; le contenu vient de lib/data/arrival-checklist.ts.
const PHASE_STYLES = [
  { Icon: Plane, accent: '77,143,255' },
  { Icon: Home, accent: '1,77,248' },
  { Icon: ClipboardList, accent: '16,185,129' },
];

const PHASES = CHECKLIST_PHASES.map((phase, i) => ({
  num: String(i + 1).padStart(2, '0'),
  title: phase.title,
  subtitle: phase.subtitle,
  items: phase.sections.flatMap((section) => section.items),
  ...PHASE_STYLES[i],
}));

const RELATED = [
  { href: '/blog/visa-etudiant-france-maroc-2026', label: 'Guide complet visa étudiant France depuis le Maroc 2026', Icon: MapPin },
  { href: '/blog/visa-etudiant-france-algerie-2026', label: "Visa étudiant France depuis l'Algérie 2026 — tout savoir", Icon: MapPin },
  { href: '/blog/titre-sejour-etudiant-france-renouvellement', label: 'Titre de séjour étudiant — renouvellement complet', Icon: CreditCard },
  { href: '/blog/caf-etudiant-etranger-delais-documents-erreurs', label: 'CAF étudiant étranger — délais, documents et erreurs', Icon: Banknote },
  { href: '/pays/etudier-en-france-depuis-le-maroc', label: 'Étudier en France depuis le Maroc — démarches et délais', Icon: BookOpen },
];

const FAQ_ITEMS = [
  {
    q: "Qu'est-ce que la checklist arrivée en France ?",
    a: `La checklist arrivée en France de Dalili est un PDF gratuit de 3 pages qui liste les ${CHECKLIST_COUNT} démarches essentielles pour les étudiants internationaux : préparation avant le départ (Campus France, visa VLS-TS, logement), démarches à l'arrivée (validation ANEF, Assurance Maladie, CAF) et suivi dans les 3 premiers mois (Carte Vitale, OFII, titre de séjour).`,
  },
  {
    q: 'La checklist est-elle gratuite ?',
    a: "Oui, entièrement gratuite. Tu peux la télécharger, l'imprimer et la partager librement dans tes groupes WhatsApp, Facebook ou Discord. Elle est mise à jour régulièrement pour rester conforme aux démarches en vigueur.",
  },
  {
    q: "Qu'est-ce que la validation VLS-TS sur ANEF ?",
    a: "La validation VLS-TS est une démarche obligatoire à effectuer dans les 3 mois suivant ton arrivée en France sur le site administration-etrangers-en-france.interieur.gouv.fr. Sans cette validation, ton visa n'est plus valable comme titre de séjour. Elle coûte 100 € depuis le 1er mai 2026 (service-public.gouv.fr).",
  },
  {
    q: 'Quand faut-il faire la demande CAF en France ?',
    a: "D'abord, vérifie ton éligibilité : depuis le 1er juillet 2026, un étudiant hors UE/EEE/Suisse doit être boursier sur critères sociaux, apprenti, en contrat de professionnalisation ou salarié pour avoir droit à l'APL. Si c'est ton cas, fais la demande sur caf.fr dès le premier jour dans ton logement — l'aide n'est pas rétroactive au-delà de la date de dépôt.",
  },
  {
    q: 'Combien de temps pour recevoir la Carte Vitale ?',
    a: "Il n'y a pas de délai garanti. Après ton inscription sur etudiant-etranger.ameli.fr, tu reçois d'abord un numéro provisoire avec une attestation de droits. Quand ton numéro devient définitif, tu crées ton compte ameli et tu commandes ta carte Vitale. En attendant, présente ton attestation : le professionnel de santé te remet une feuille de soins à envoyer à ta CPAM.",
  },
];

export default function ChecklistPage() {
  return (
    <>
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Checklist' }]}
          title={<>Ton arrivée en France, sans rien oublier</>}
          lead={<>{CHECKLIST_COUNT} démarches dans l’ordre, du départ au troisième mois. Coche au fur et à mesure, ou garde le PDF.</>}
          note={<>Vérifié le {formatDateFr(CHECKLIST_VERIFIED_AT)}. Tes cases restent sur cet appareil.</>}
        >
          <div className="top-action"><DownloadBtn label="Télécharger le PDF" location="checklist_hero" /><span>3 pages A4, gratuit</span></div>
        </PageTop>
        <div className="day">
          <div className="day-inner">
            <ChecklistBoard phases={PHASES.map(({ title, subtitle, items }) => ({ title, subtitle, items }))} />

            <aside className="tool-cta" aria-label="Checklist en PDF">
              <p className="tool-cta-title">Partage-la à ceux qui partent aussi</p>
              <p>Le PDF s’envoie facilement dans un groupe WhatsApp, Facebook ou Discord.</p>
              <div><DownloadBtn label="Télécharger gratuitement" location="checklist_bottom" /></div>
            </aside>

            <section aria-labelledby="faq-heading" className="page-section">
              <h2 id="faq-heading" className="page-h2">Questions fréquentes</h2>
              <QaList items={FAQ_ITEMS} level="h3" />
            </section>

            <nav className="next-list" aria-label="Pour continuer">
              <p className="next-list-title">Pour continuer</p>
              <ul>
                <li><Link href="/simulateur" data-cta="simulateur" data-cta-location="checklist">Combien ça coûte selon ta ville&nbsp;? Fais ton budget</Link></li>
                {RELATED.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
              </ul>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
