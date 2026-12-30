import type { Metadata } from 'next';
import Link from 'next/link';
import PageTop from '@/components/PageTop';
import CallPrep from '@/components/CallPrep';
import MentorPhones from '@/components/MentorPhones';
import { CHARTER } from '@/lib/mentoring';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';
const PAGE_URL = `${SITE_URL}/mentorat`;
const TITLE = 'Mentorat gratuit pour étudiants étrangers en France';
const DESCRIPTION = 'Parle 30 minutes en visio avec un étudiant déjà installé en France. Gratuit, mentors vérifiés, bientôt dans l’application Dalili. Prépare déjà tes questions.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { title: `${TITLE} | Dalili`, description: DESCRIPTION, url: PAGE_URL, siteName: 'Dalili', type: 'website', images: [DEFAULT_OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: `${TITLE} | Dalili`, description: DESCRIPTION, images: [DEFAULT_OG_IMAGE.url] },
};

const steps = [
  { title: 'Tu choisis', text: 'L’application te propose des mentors qui te ressemblent, par exemple du même pays. Elle te dit pourquoi elle te les propose.' },
  { title: 'Tu demandes un appel', text: 'Un sujet, un jour, une heure parmi ses créneaux libres. L’heure s’affiche à celle de ton téléphone.' },
  { title: 'Vous parlez 30 minutes', text: 'En visio, dans l’application. Le salon ouvre 15 minutes avant.' },
  { title: 'Tu gardes le contact', text: 'Vous pouvez vous écrire dans l’application. Après l’appel, tu laisses une note qui aide les suivants.' },
];

const faq = [
  { q: 'Le mentorat est-il vraiment gratuit ?', a: 'Oui. Les mentors sont des étudiants bénévoles. Leur charte leur interdit de demander de l’argent, un cadeau ou un service en échange.' },
  { q: 'Qui sont les mentors ?', a: 'Des étudiants majeurs qui vivent et étudient déjà en France. L’équipe Dalili vérifie leur titre de séjour ou leur visa et leur certificat de scolarité de l’année, puis supprime ces documents.' },
  { q: 'Quand le mentorat sera-t-il ouvert ?', a: 'Il arrive avec l’application Dalili, qui n’est pas encore sortie. Laisse ton email : on te prévient le jour de la sortie.' },
  { q: 'Un mentor peut-il me garantir le visa ou une admission ?', a: 'Non, personne ne le peut. Un mentor raconte ce qu’il a vécu. Pour une règle, un montant ou une date, vérifie toujours la source officielle : elle est indiquée dans nos guides.' },
  { q: 'Que faire si un échange me met mal à l’aise ?', a: 'Tu peux signaler ou bloquer la personne depuis l’application. N’envoie jamais ton passeport, ton relevé bancaire ni un mot de passe : un mentor ne doit pas te les demander.' },
  { q: 'Comment devenir mentor ?', a: 'Il faut avoir 18 ans ou plus, vivre et étudier en France, et accepter la charte. La candidature se fera dans l’application, avec un titre de séjour ou un visa et un certificat de scolarité.' },
];
const typo = (text: string) => text.replace(/ ([?!:;%€])/g, '\u00a0$1');

const jsonLd = [
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Mentorat', item: PAGE_URL },
  ] },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
];

/** Le mentorat de l'application, expliqué avant sa sortie : comment ça marche, un billet d'appel à préparer, les règles. */
export default function MentoratPage() {
  return (
    <main className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageTop
        photo="villes/strasbourg"
        crumbs={[{ label: 'Mentorat' }]}
        title={<>Parle à quelqu’un qui a déjà fait ta&nbsp;route</>}
        lead={<>Un étudiant déjà installé en France répond à tes questions en visio, pendant 30&nbsp;minutes. C’est gratuit.</>}
        note={<>Le mentorat arrive avec l’application Dalili, qui n’est pas encore sortie.</>}
      >
        <div className="top-actions">
          <a href="#waitlist" className="top-button" data-cta="waitlist" data-cta-location="mentorat">Me prévenir à la sortie</a>
          <a href="#questions" className="top-link">Préparer mes questions</a>
        </div>
      </PageTop>

      <div className="day">
        <section className="split split--phones" aria-labelledby="mt-steps">
          <MentorPhones />
          <div>
            <h2 id="mt-steps" className="scene-title">Comment ça va se passer</h2>
            <ol className="then then--big">{steps.map((step) => <li key={step.title}><b>{step.title}</b><span>{step.text}</span></li>)}</ol>
          </div>
        </section>

        <section id="questions" className="solo" aria-labelledby="mt-call">
          <h2 id="mt-call" className="scene-title">Prépare tes questions dès maintenant</h2>
          <p>Trente minutes passent vite. Choisis un sujet, garde les questions, et lis le guide en attendant.</p>
          <CallPrep />
        </section>

        <section className="pact" aria-labelledby="mt-rules">
          <div className="pact-inner">
            <div>
              <h2 id="mt-rules" className="scene-title">Une charte, avant d’aider</h2>
              <p>Chaque mentor accepte ces six engagements. Ils te protègent, et le mentor aussi.</p>
            </div>
            <dl>{CHARTER.map((rule) => <div key={rule.title}><dt>{rule.title}</dt><dd>{typo(rule.text)}</dd></div>)}</dl>
          </div>
        </section>

        <section className="split" aria-labelledby="mt-become">
          <div className="split-head">
            <h2 id="mt-become" className="scene-title">Tu étudies déjà en France&nbsp;?</h2>
            <p>Ce que tu as appris en arrivant vaut de l’or pour celui qui prépare son départ.</p>
          </div>
          <div>
            <dl className="promises">
              <div><dt>Ce qu’il faut</dt><dd>18 ans ou plus, une vie étudiante en France, et la charte acceptée.</dd></div>
              <div><dt>Ce qu’on vérifie</dt><dd>Ton titre de séjour ou ton visa, et ton certificat de scolarité de l’année. Seule l’équipe les voit, puis ils sont supprimés.</dd></div>
              <div><dt>Ton temps</dt><dd>Tu ouvres les créneaux que tu veux, et tu acceptes ou refuses chaque demande.</dd></div>
            </dl>
            <a href="mailto:bonjour@dalili.study?subject=Je%20veux%20devenir%20mentor" className="day-button day-button--second">Je veux devenir mentor</a>
          </div>
        </section>

        <section className="faq" aria-labelledby="mt-faq">
          <div className="faq-head">
            <h2 id="mt-faq" className="scene-title">Tes questions</h2>
            <p>Une question plus urgente&nbsp;? Demande à l’<Link href="/assistant">assistant</Link>, il répond avec la source.</p>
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
