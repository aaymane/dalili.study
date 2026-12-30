import type { CalendrierStep } from '@/lib/calendrier-data';
import { SITE, button, email, esc, linkRows, question, section, steps, ticket } from './components/EmailBase';

export interface CalendrierEmailProps {
  paysLabel: string;
  rentreeLabel: string;
  etapes: CalendrierStep[];
  /** Date limite officielle, seulement quand Campus France l'a publiée pour ce pays. */
  deadline?: { label: string; value: string };
}

export const calendrierSubject = (p: CalendrierEmailProps) => `Ton calendrier Campus France : ${p.paysLabel}, ${p.rentreeLabel.toLowerCase()}`;

export const calendrierText = (p: CalendrierEmailProps) => `Ton calendrier Campus France
${p.paysLabel}, rentrée de ${p.rentreeLabel.toLowerCase()}
${p.deadline ? `\n${p.deadline.label} : ${p.deadline.value}\n` : ''}
${p.etapes.map((step) => `- ${step.mois} : ${step.action}`).join('\n')}

Le PDF joint explique chaque étape. En ligne : ${SITE}/calendrier

L’équipe Dalili`;

export const renderCalendrierEmail = (p: CalendrierEmailProps) => email({
  subject: esc(calendrierSubject(p)),
  preview: p.deadline ? `${p.deadline.label} : ${p.deadline.value}` : `${p.etapes.length} étapes, dans l’ordre.`,
  title: 'Ton calendrier, étape&nbsp;par&nbsp;étape.',
  lead: `${p.etapes.length}&nbsp;étapes, de ton dossier à ton arrivée. Le PDF joint les explique une par une.`,
  body: ticket(['Départ', esc(p.paysLabel)], ['Rentrée', esc(p.rentreeLabel)], p.deadline
    ? { label: esc(p.deadline.label), value: esc(p.deadline.value).replace(/ /g, '&nbsp;'), big: true }
    : { label: 'Date limite', value: 'Campus France ne l’a pas encore publiée pour cette rentrée.' })
    // Le détail s'affiche pour les étapes à ne pas rater ; le PDF explique toutes les autres.
    + section('Tes étapes', steps(p.etapes.map((step) => ({ when: esc(step.mois), title: esc(step.action), now: step.urgence === 'rouge', text: step.urgence === 'rouge' ? esc(step.description) : undefined }))) + button(`${SITE}/calendrier`, 'Voir mon calendrier'), true)
    + section('Pour avancer', linkRows([
      { href: `${SITE}/simulateur`, title: 'Calcule ton budget' },
      { href: `${SITE}/checklist`, title: 'Prépare ton arrivée' },
    ]) + question),
  reason: 'Tu reçois cet email car tu as demandé ce PDF sur',
});
