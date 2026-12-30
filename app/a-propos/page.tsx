import type { Metadata } from 'next';
import Link from 'next/link';
import PageTop from '@/components/PageTop';
import AboutJoinForm from '@/components/AboutJoinForm';
import { getSiteStats } from '@/lib/data/site-stats';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = 'https://dalili.study';
const { guidesCount, villesCount, paysNommesCount } = getSiteStats();

export const metadata: Metadata = {
  title: 'Dalili — Guide de référence pour les étudiants internationaux en France',
  description: "Dalili documente l'intégralité du parcours étudiant en France : visa, Campus France, logement CROUS, CAF, banque, sécurité sociale. Sources officielles uniquement.",
  alternates: { canonical: `${SITE_URL}/a-propos` },
  openGraph: {
    title: 'Dalili — Guide de référence pour étudiants internationaux en France',
    description: `Plateforme de référence créée en 2025, couvrant ${guidesCount} démarches pour ${paysNommesCount} pays d'origine.`,
    url: `${SITE_URL}/a-propos`,
    siteName: 'Dalili',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'À propos', item: `${SITE_URL}/a-propos` },
  ],
};

const stats = [
  { value: String(guidesCount), label: 'Guides & démarches' },
  { value: String(villesCount), label: 'Villes documentées' },
  { value: String(paysNommesCount), label: 'Pays couverts' },
];

const coverage = [
  { label: 'Visa et Campus France',      href: '/blog' },
  { label: 'Logement CROUS et privé',    href: '/blog' },
  { label: 'Budget et aides (CAF, CSS)', href: '/blog' },
  { label: 'Banque et finances',         href: '/blog' },
  { label: "Démarches à l'arrivée",      href: '/blog' },
  { label: 'Vie étudiante',              href: '/villes' },
];

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'À propos' }]}
          title="Dalili, mon guide"
          lead={<>En arabe, dalili (<span lang="ar" dir="rtl">دليلي</span>) veut dire «&nbsp;mon guide&nbsp;». Pas un guide générique. Le tien.</>}
          note="Mise à jour : décembre 2026"
        />
        <div className="day">
          <div className="day-inner prose about">
            <h2>Qui sommes-nous</h2>
            <p>Dalili a été créé en 2025 par des étudiants internationaux qui ont vécu les difficultés administratives du parcours étudiant en France. OFII à valider, compte bancaire sans justificatif de domicile, Crous, CAF, Ameli&nbsp;: chaque démarche peut bloquer pendant des semaines si on ne sait pas exactement quoi faire, dans quel ordre, avec quels documents.</p>
            <p>Les ressources existantes (Campus France, Studyrama, L’Étudiant) s’adressent aux étudiants qui connaissent déjà le système. Dalili s’adresse à ceux qui arrivent de l’extérieur, avec des documents, des délais et des contraintes différents.</p>
            <p>Notre mission&nbsp;: devenir la ressource la plus fiable, la plus complète et la plus honnête pour les étudiants internationaux en France.</p>

            <h2>Sources officielles uniquement</h2>
            <p>Les montants et les dates de nos guides s’appuient sur les sites officiels. Nous citons la source, nous relisons les guides régulièrement et nous corrigeons les erreurs qu’on nous signale.</p>
            <p>Nos références&nbsp;: Campus France, ministère de l’Enseignement supérieur, Service-public.gouv.fr, CAF.fr, Ameli.fr, france-visas.gouv.fr, ANEF, Cnous et consulats français par pays.</p>
            <p><strong>Quand une information officielle n’est pas publiée, ou quand deux sources se contredisent, nous l’écrivons au lieu de deviner.</strong></p>

            <h2>Dalili en chiffres</h2>
            <dl className="figures">
              {stats.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}
            </dl>

            <h2>Du dossier à la vie sur place</h2>
            <p>Dalili suit tout le parcours, de la préparation du dossier Campus France à la vie quotidienne en France. Notre <Link href="/assistant">assistant gratuit</Link> répond aussi à tes questions en français, en arabe ou en darija, sans inscription, à partir de ces mêmes guides.</p>
            <ul className="lines">
              {coverage.map(item => <li key={item.label}><Link href={item.href}><span>{item.label}</span></Link></li>)}
            </ul>

            <aside className="tool-cta">
              <p className="tool-cta-title">Reste informé</p>
              <p>Laisse ton email, on te prévient dès qu’un nouveau guide sort.</p>
              <AboutJoinForm />
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
