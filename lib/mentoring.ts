/** Le mentorat de l'application Dalili : les règles reprennent la charte et les écrans de l'app (relevé du 29/12/2026). */
export const CALL_MINUTES = 30;

export interface CallTopic { id: string; label: string; questions: [string, string, string]; guide: { href: string; label: string } }

export const CALL_TOPICS: CallTopic[] = [
  { id: 'campus-france', label: 'Campus France', questions: ['Comment as-tu présenté ton projet d’études ?', 'Quelles questions t’a-t-on posées à l’entretien ?', 'Qu’est-ce que tu ferais autrement dans ton dossier ?'], guide: { href: '/faq/campus-france', label: 'Les réponses sur Campus France' } },
  { id: 'visa', label: 'Le visa', questions: ['Comment as-tu justifié tes ressources ?', 'Quels papiers t’ont pris le plus de temps ?', 'Combien de temps as-tu attendu la réponse ?'], guide: { href: '/faq/visa-etudiant-france', label: 'Les réponses sur le visa' } },
  { id: 'logement', label: 'Le logement', questions: ['Comment as-tu trouvé ton logement à distance ?', 'Quel quartier me conseilles-tu, et lequel éviter ?', 'As-tu eu besoin d’un garant ?'], guide: { href: '/faq/logement-etudiant-france', label: 'Les réponses sur le logement' } },
  { id: 'argent', label: 'L’argent', questions: ['Combien dépenses-tu vraiment par mois ?', 'Quelle dépense t’a surpris au début ?', 'Comment as-tu trouvé un travail étudiant ?'], guide: { href: '/simulateur', label: 'Calculer mon budget' } },
  { id: 'arrivee', label: 'L’arrivée', questions: ['Qu’as-tu fait en premier en arrivant ?', 'Qu’est-ce que tu regrettes de ne pas avoir apporté ?', 'Quelle démarche faut-il lancer tout de suite ?'], guide: { href: '/checklist', label: 'Voir la checklist d’arrivée' } },
  { id: 'etudes', label: 'La vie à l’université', questions: ['Quelle différence avec les cours chez nous ?', 'Comment t’es-tu fait des amis ?', 'Comment t’organises-tu pour les examens ?'], guide: { href: '/universites', label: 'Voir les universités' } },
];

/** Les six engagements de la charte du mentor. */
export const CHARTER = [
  { title: '18 ans ou plus', text: 'Le mentorat est réservé aux adultes.' },
  { title: 'Bienveillance', text: 'Le mentor écoute sans juger. Chaque parcours est différent.' },
  { title: 'Gratuité', text: 'Jamais d’argent, de cadeau ni de service en échange.' },
  { title: 'Aucun document personnel', text: 'Jamais de passeport, de relevé bancaire ni de mot de passe.' },
  { title: 'Dans Dalili au début', text: 'Pendant 30 jours, pas de numéro ni de rendez-vous en dehors de l’application.' },
  { title: 'L’équipe est prévenue', text: 'Danger, détresse ou arnaque : le mentor le signale tout de suite.' },
] as const;
