import { CHECKLIST_COUNT, CHECKLIST_PHASES } from '@/lib/data/arrival-checklist';
import { SITE, button, email, esc, linkRows, question, section, steps, ticket } from './components/EmailBase';

const GUIDES = [
  { title: 'Visa étudiant depuis le Maroc', href: `${SITE}/blog/visa-etudiant-france-maroc-2026` },
  { title: 'Demander un logement CROUS', href: `${SITE}/blog/logement-crous-etudiant-etranger-demande` },
  { title: 'CAF : délais, documents, erreurs', href: `${SITE}/blog/caf-etudiant-etranger-delais-documents-erreurs` },
];

/** Email de la checklist d'arrivée. Le nombre de démarches et les urgences viennent de la checklist elle-même. */
export function renderChecklistEmail(): string {
  const urgent = CHECKLIST_PHASES.flatMap((phase) => phase.sections.flatMap((part) => part.items.filter((item) => item.urgent).map((item) => ({ ...item, when: phase.title }))));
  return email({
    subject: 'Ta checklist d’arrivée en France',
    preview: `${CHECKLIST_COUNT} démarches, dans l’ordre.`,
    title: 'Ta checklist est&nbsp;prête.',
    lead: `${CHECKLIST_COUNT} démarches, dans le bon ordre&nbsp;: avant le départ, à l’arrivée, puis dans les 3&nbsp;premiers mois.`,
    body: ticket(['Départ', 'Chez toi'], ['Arrivée', 'France'], { label: 'Ton PDF', value: 'garde-le, tu coches au fur et à mesure.' })
      + section('À faire sans attendre', steps(urgent.map((item) => ({ when: esc(item.when), title: esc(item.text), text: item.note && esc(item.note) }))) + button(`${SITE}/api/checklist`, 'Télécharger ma checklist'), true)
      + section('Pour aller plus loin', linkRows(GUIDES) + question),
    reason: 'Tu reçois cet email car tu as demandé cette checklist sur',
  });
}
