import type { Metadata } from 'next';
import Link from 'next/link';

import PageTop from '@/components/PageTop';
import PartnerForm from '@/components/PartnerForm';
import PartnerKinds from '@/components/partners/PartnerKinds';
import { getSiteStats } from '@/lib/data/site-stats';

import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';
const PAGE_URL = `${SITE_URL}/partenaires`;
const { guidesCount, villesCount, paysNommesCount } = getSiteStats();

const TITLE = 'Devenir partenaire — banques, écoles, logement, assurance';
const DESCRIPTION =
  'Banque, école, assureur, bailleur, opérateur ou association : proposez un partenariat à Dalili pour aider les étudiants internationaux à réussir leur arrivée en France.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  robots: { index: true, follow: true },
  openGraph: {
    title: `${TITLE} | Dalili`,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: 'Dalili',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} | Dalili`,
    description: DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

const reach = [
  { value: `${guidesCount}`, label: 'guides et démarches vérifiés' },
  { value: `${villesCount}`, label: 'villes françaises documentées' },
  { value: `${paysNommesCount}`, label: 'pays d’origine couverts' },
];
const survey = [
  { value: '82 %', label: 'jugent la préparation difficile' },
  { value: '74 %', label: 'redoutent l’isolement en arrivant' },
  { value: '15 %', label: 'font confiance aux infos trouvées en ligne' },
];

const rules = [
  { title: 'L’étudiant d’abord', text: 'Une offre n’apparaît sur Dalili que si elle répond à un besoin réel des étudiants internationaux.' },
  { title: 'Partenariat affiché', text: 'Chaque lien partenaire est signalé comme tel. Les étudiants savent toujours à qui ils ont affaire.' },
  { title: 'Contenu indépendant', text: 'Un partenariat n’achète ni un avis ni une place dans un classement. Nos guides restent fondés sur les sources officielles.' },
  { title: 'Données protégées', text: 'Les coordonnées d’un étudiant ne sont jamais transmises à un partenaire sans son accord explicite.' },
];

const steps = [
  { title: 'Vous décrivez votre projet', time: '2 minutes', text: 'Le formulaire est court. Une idée en quelques lignes suffit.' },
  { title: 'L’équipe vous répond', time: 'Sous 48 h', text: 'Directement à l’adresse que vous indiquez, pour en parler de vive voix.' },
  { title: 'On choisit le bon format', time: 'Ensemble', text: 'Fiche dans l’application, mention dans un guide, offre réservée aux étudiants : selon ce qui leur sert vraiment.' },
];

const faq = [
  {
    q: 'Qui peut devenir partenaire de Dalili ?',
    a: 'Toute organisation dont le service aide un étudiant international à préparer ou réussir son installation en France : banques, écoles et universités, assurances et mutuelles, logement, mobilité et télécom, associations et institutions.',
  },
  {
    q: 'Un partenaire peut-il payer pour un avis ou un meilleur classement ?',
    a: 'Non. Les guides, comparatifs et classements de Dalili restent indépendants et fondés sur les sources officielles. Un partenariat ne modifie jamais leur contenu.',
  },
  {
    q: 'Les étudiants savent-ils qu’un lien est un partenariat ?',
    a: 'Oui. Chaque lien partenaire est signalé clairement sur le site, comme le précisent nos mentions légales.',
  },
  {
    q: 'Que deviennent les informations envoyées dans ce formulaire ?',
    a: 'Elles servent uniquement à vous répondre. Seule l’équipe Dalili les lit. Votre adresse IP n’est pas conservée, seulement une empreinte chiffrée qui limite les envois répétés. Vous pouvez demander leur suppression à bonjour@dalili.study.',
  },
  {
    q: 'En combien de temps répondez-vous ?',
    a: 'En général sous 48 heures. Pour une question urgente, écrivez directement à bonjour@dalili.study.',
  },
];

const typo = (text: string) => text.replace(/ ([?!:;%€])/g, '\u00a0$1');

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Partenaires', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

/** Devenir partenaire : la ligne du trajet de l'étudiant, les règles, puis la demande. */
export default function PartenairesPage() {
  return (
    <main className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageTop
        photo="villes/bordeaux"
        crumbs={[{ label: 'Partenaires' }]}
        title={<>Soyez là au bon moment du&nbsp;voyage</>}
        lead={<>Les étudiants du Maghreb et d’Afrique francophone préparent leur arrivée en France avec Dalili. À chaque étape, ils cherchent une solution fiable&nbsp;: devenez la leur.</>}
      >
        <div className="top-actions">
          <a href="#demande" className="top-button">Proposer un partenariat</a>
          <a href="mailto:bonjour@dalili.study?subject=Partenariat%20Dalili" className="top-link">bonjour@dalili.study</a>
        </div>
      </PageTop>

      <div className="day">
        <section className="split" aria-labelledby="pt-kinds">
          <div className="split-head">
            <h2 id="pt-kinds" className="scene-title">À quelle étape êtes-vous utile&nbsp;?</h2>
            <p>Voici le trajet d’un étudiant, du projet aux premiers mois. Touchez votre arrêt&nbsp;: la demande s’ouvre avec votre métier.</p>
          </div>
          <PartnerKinds />
        </section>

        <section className="split" aria-labelledby="pt-values">
          <div className="split-head">
            <h2 id="pt-values" className="scene-title">Une place dans leur parcours, pas une publicité</h2>
          </div>
          <div>
            <dl className="promises">
              <div><dt>Le bon moment</dt><dd>Votre offre apparaît à l’étape où l’étudiant en a besoin&nbsp;: le visa, le logement, le compte, la mutuelle. Pas avant, pas au hasard.</dd></div>
              <div><dt>La confiance</dt><dd>Les étudiants viennent chercher une information vérifiée. Vous êtes présent dans un cadre qu’ils croient.</dd></div>
              <div><dt>Des demandes choisies</dt><dd>Un étudiant vous contacte parce qu’il l’a décidé. Ses coordonnées ne sont jamais transmises sans son accord explicite.</dd></div>
            </dl>
            <h3 className="split-sub">Ce que Dalili couvre aujourd’hui</h3>
            <dl className="figures">{reach.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
            <h3 className="split-sub">Ce que vivent les étudiants</h3>
            <dl className="figures">{survey.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
            <p className="split-note">Enquête menée par Dalili auprès d’étudiants internationaux.</p>
          </div>
        </section>

        <section className="pact" aria-labelledby="pt-rules">
          <div className="pact-inner">
            <div>
              <h2 id="pt-rules" className="scene-title">La confiance des étudiants ne s’achète&nbsp;pas</h2>
              <p>C’est elle qui fait la valeur d’un partenariat. Ces règles la protègent, pour eux comme pour vous.</p>
            </div>
            <dl>{rules.map((rule) => <div key={rule.title}><dt>{rule.title}</dt><dd>{rule.text}</dd></div>)}</dl>
          </div>
        </section>

        <section id="demande" className="split split--form" aria-labelledby="pt-form">
          <div className="split-head">
            <h2 id="pt-form" className="scene-title">Proposez votre partenariat</h2>
            <p>Quelques lignes suffisent. L’équipe lit chaque demande et vous répond personnellement.</p>
            <ol className="then">{steps.map((step) => <li key={step.title}><b>{step.title}</b><small>{step.time}</small><span>{step.text}</span></li>)}</ol>
          </div>
          <div className="pt-sheet"><PartnerForm /></div>
        </section>

        <section className="faq" aria-labelledby="pt-faq">
          <div className="faq-head">
            <h2 id="pt-faq" className="scene-title">Vos questions</h2>
            <p>Vous êtes étudiant ou étudiante&nbsp;? Les réponses sont dans les <Link href="/blog">guides</Link>, et l’équipe vous lit sur la page <Link href="/contact">contact</Link>.</p>
          </div>
          <div>
            {faq.map((item) => (
              <details key={item.q}>
                <summary><h3>{typo(item.q)}</h3></summary>
                <div className="faq-answer"><p>{typo(item.a)}</p></div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
