import { SITE, button, email, linkRows, question, section, ticket } from './components/EmailBase';

export const WAITLIST_SUBJECT = 'C’est noté : on te prévient quand l’appli sort';

/** Ce que l'étudiant peut déjà faire sur le site, en attendant l'application. */
const NOW = [
  { href: '/calendrier', title: 'Trouve ta date limite', text: 'Les dates Campus France de ton pays.' },
  { href: '/simulateur', title: 'Calcule ton budget', text: 'Loyer, repas et transport, selon ta ville.' },
  { href: '/checklist', title: 'Prépare ton arrivée', text: '32 démarches, dans l’ordre.' },
];

/** Version texte, lue par les messageries sans image et les lecteurs d'écran simples. */
export const waitlistText = () => `C’est noté.

On t’écrit dès que l’application Dalili est prête : tes étapes, ton budget, tes papiers et tes questions, au même endroit.

En attendant, avance déjà sur le site :
${NOW.map((item) => `- ${item.title} : ${SITE}${item.href}`).join('\n')}

Une question ? Réponds à cet email.

L’équipe Dalili

Tu reçois cet email car tu as laissé ton adresse sur dalili.study.
Pour ne plus en recevoir, réponds « stop ».`;

/** Email de bienvenue : le billet du site, avec les vrais écrans de l'application. */
export const renderWaitlistEmail = () => email({
  subject: WAITLIST_SUBJECT,
  preview: 'En attendant, trouve ta date limite et calcule ton budget.',
  title: 'C’est noté.<br>On&nbsp;t’écrit à&nbsp;la&nbsp;sortie.',
  lead: 'Bientôt, Dalili sera dans ta poche&nbsp;: tes étapes, ton budget, tes papiers et tes questions, au même endroit.',
  image: { file: 'appli.jpg', alt: 'Deux écrans de l’application Dalili : tes étapes et tes papiers' },
  body: ticket(['Départ', 'Chez toi'], ['Arrivée', 'France'], { label: 'Appli Dalili', value: 'bientôt. Tu&nbsp;es&nbsp;inscrit·e.' })
    + section('En attendant, avance déjà', linkRows(NOW.map((item) => ({ ...item, href: SITE + item.href }))) + button(`${SITE}/calendrier`, 'Voir ma date limite') + question, true),
  reason: 'Tu reçois cet email car tu as laissé ton adresse sur',
});
