import '../voyage.css';
import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import Link from 'next/link';
import SimulateurBudget from '@/components/SimulateurBudget';
import { DEFAULT_OG_IMAGE, organizationRef } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

export const metadata: Metadata = {
  title: 'Simulateur budget étudiant étranger France 2026',
  description:
    'Calcule ton budget exact pour étudier en France selon ta ville. Loyer CROUS ou privé, CAF, nourriture, transport — résultat en 2 minutes. Vrais prix 2026. Consulat accepte ce budget ? Vérifie ici.',
  alternates: { canonical: `${SITE_URL}/simulateur` },
  openGraph: {
    title: 'Simulateur budget étudiant étranger France 2026 | Dalili',
    description:
      'Calcule ton budget mensuel réel pour étudier en France : loyer, CAF, nourriture, transport. Personnalisé selon ta ville et ta situation.',
    url: `${SITE_URL}/simulateur`,
    siteName: 'Dalili',
    type: 'website',
    images: [{ ...DEFAULT_OG_IMAGE, alt: 'Simulateur budget étudiant étranger France 2026 — Dalili' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Simulateur budget étudiant étranger France 2026 | Dalili',
    description:
      'Calcule ton budget mensuel réel pour étudier en France. Personnalisé selon ta ville, ton logement et ta situation. Gratuit.',
    images: [DEFAULT_OG_IMAGE.url],
  },
};

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Simulateur budget', item: `${SITE_URL}/simulateur` },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Simulateur budget étudiant étranger France 2026',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'All',
    description:
      'Outil interactif gratuit pour estimer le budget mensuel d\'un étudiant étranger en France. Calcule le loyer, la nourriture, le transport et les aides CAF selon la ville choisie.',
    url: `${SITE_URL}/simulateur`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    author: organizationRef,
    dateModified: '2026-06-22',
    inLanguage: 'fr',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Quel est le budget mensuel moyen d\'un étudiant étranger en France ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Avec les montants publiés par Campus France en mars 2026 et 30 € de téléphone et wifi, compte environ 590 à 900 € par mois en chambre Crous hors Île-de-France, et 760 à 1 140 € à Paris, sans aucune aide. Un appartement coûte plus cher : l\'UNEF estime en 2026 le mois d\'un étudiant logé dans le privé de 1 080,55 € à Limoges à 1 618,41 € à Paris. Le simulateur de Dalili calcule une estimation personnalisée selon ta ville, ton logement et ton niveau d\'études.',
        },
      },
      {
        '@type': 'Question',
        name: 'La CAF est-elle accessible aux étudiants étrangers en France ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Plus automatiquement depuis le 1er juillet 2026. Un étudiant hors UE/EEE/Suisse doit être boursier sur critères sociaux, en contrat d\'apprentissage, en contrat de professionnalisation, ou salarié pour garder le droit à l\'APL/ALS (loi n° 2026-103 du 19 février 2026, art. 179). Pour les étudiants éligibles, le montant dépend de la ville, du loyer et des ressources : fais la simulation officielle sur caf.fr, puis la demande dès l\'arrivée en France.',
        },
      },
      {
        '@type': 'Question',
        name: 'Combien coûte un logement CROUS pour un étudiant étranger ?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Les résidences CROUS sont les logements les plus abordables pour les étudiants en France. D\'après Campus France (mise à jour de mars 2026), une chambre coûte de 300 à 650 € par mois en Île-de-France et de 250 à 500 € dans les autres régions. Les logements sont publiés sur trouverunlogement.lescrous.fr.',
        },
      },
    ],
  },
];

export default function SimulateurPage() {
  return (
    <>
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <main className="page">
        <PageTop slim
          crumbs={[{ label: 'Simulateur de budget' }]}
          title={<>Combien ça coûte vraiment d’étudier en France ?</>}
          lead={<>Touche une réponse, ton ticket se remplit.</>}
        />
        <div className="day">
        <div className="day-inner sim-page">


          {/* Simulator component */}
          <SimulateurBudget />

          {/* Bottom context */}
          <nav className="next-list" aria-label="Pour continuer">
            <p className="next-list-title">Pour continuer</p>
            <ul>
              {[
                {
                  title: 'Budget détaillé',
                  desc: 'Notre guide complet sur le budget mensuel d\'un étudiant étranger en France pour 2026.',
                  href: '/blog/budget-mensuel-etudiant-etranger-france-2026',
                  label: 'Lire le guide →',
                },
                {
                  title: 'Logement CROUS',
                  desc: 'Tout ce qu\'il faut savoir pour obtenir un logement CROUS depuis l\'étranger.',
                  href: '/blog/logement-crous-etudiant-etranger-demande',
                  label: 'Guide CROUS →',
                },
                {
                  title: 'CAF & APL',
                  desc: 'Délais, documents, erreurs à éviter pour ne pas rater ton aide au logement.',
                  href: '/blog/caf-etudiant-etranger-delais-documents-erreurs',
                  label: 'Guide CAF →',
                },
              ].map(item => (
                <li key={item.href}><Link href={item.href} data-cta={item.href.replace(/^\//, '')} data-cta-location="simulateur_related">{item.title}<small>{item.desc}</small></Link></li>
              ))}
            </ul>
          </nav>
        </div>
        </div>
      </main>
    </>
  );
}
