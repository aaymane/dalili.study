import { PAYS_INFO } from '@/lib/calendrier-data';
import { CVEC_ANNUAL, FIXED_MONTHLY } from '@/lib/tools/budget';
import { SITE, amounts, button, email, esc, euros, link, linkRows, note, question, section, ticket } from './components/EmailBase';

export interface BudgetResultEmailProps {
  villeName: string;
  /** Photo de la ville, par exemple `villes/lyon.jpg`. */
  photo?: string;
  logementName: string;
  niveauName: string;
  paysName: string;
  paySlug: string;
  paiement_frais: 'unique' | 'mensuel';
  housing: number;
  food: number;
  transport: number;
  tuitionMonthly: number;
  tuitionAnnual: number;
  totalDepenses: number;
  cafEstimee: number;
  resteAFinancer: number;
}

/** Les lignes du budget, communes à l'email, à sa version texte et au PDF. */
export const budgetRows = (p: BudgetResultEmailProps) => [
  { label: `Loyer (${p.logementName})`, amount: p.housing },
  { label: 'Courses', amount: p.food },
  { label: 'Transport', amount: p.transport },
  { label: 'Téléphone et wifi', amount: FIXED_MONTHLY.phone },
  { label: 'Entretien et hygiène', amount: FIXED_MONTHLY.misc },
  ...(p.paiement_frais === 'mensuel' ? [{ label: 'Frais d’inscription, répartis sur 12 mois', amount: p.tuitionMonthly }] : []),
];

export const budgetSubject = (p: BudgetResultEmailProps) => `Ton budget à ${p.villeName} : ${p.totalDepenses} € par mois`;

export const budgetText = (p: BudgetResultEmailProps) => `Ton budget à ${p.villeName}

${budgetRows(p).map((row) => `${row.label} : ${row.amount} €`).join('\n')}
Total, sans aide : ${p.totalDepenses} € par mois
Aide au logement : ${p.cafEstimee > 0 ? `-${p.cafEstimee} € (estimation)` : 'non incluse'}
Reste à financer : ${p.resteAFinancer} € par mois

À payer une fois, à la rentrée : ${p.tuitionAnnual + CVEC_ANNUAL} € (frais d’inscription et CVEC).

Le PDF complet est joint à cet email. Pour refaire le calcul : ${SITE}/simulateur

L’équipe Dalili`;

export function renderBudgetResultEmail(p: BudgetResultEmailProps): string {
  const country = PAYS_INFO[p.paySlug];
  const known = country && p.paySlug !== 'autre';
  const guides = [
    ...(known ? [{ href: country.cfLink, title: `Campus France&nbsp;: ${esc(country.label)}` }] : [{ href: `${SITE}/calendrier`, title: 'Les dates Campus France de ton pays' }]),
    ...(known && country.visaLink !== country.cfLink ? [{ href: country.visaLink, title: `Le visa étudiant&nbsp;: ${esc(country.label)}` }] : []),
    { href: `${SITE}/blog/logement-crous-etudiant-etranger-demande`, title: 'Demander un logement CROUS' },
    { href: `${SITE}/blog/reforme-apl-etudiant-etranger-2026`, title: 'Aide au logement : qui y a droit' },
    { href: `${SITE}/checklist`, title: 'Ta checklist d’arrivée' },
  ].slice(0, 5);

  return email({
    subject: esc(budgetSubject(p)),
    preview: `Loyer, courses, transport : le détail pour ${esc(p.villeName)}.`,
    title: `Ton budget à&nbsp;${esc(p.villeName)}.`,
    lead: `${esc(p.niveauName)}, ${esc(p.logementName.toLowerCase().replace('crous', 'CROUS'))}. C’est une estimation, le PDF est joint à cet email.`,
    image: p.photo ? { file: p.photo, alt: `Une étudiante de dos regarde ${esc(p.villeName)}` } : undefined,
    body: ticket(['Départ', known ? esc(p.paysName) : 'Chez toi'], ['Arrivée', esc(p.villeName)], { label: 'Par mois, sans aide', value: euros(p.totalDepenses), big: true })
      + section('Chaque mois', amounts([
        ...budgetRows(p).map((row) => ({ label: esc(row.label), value: euros(row.amount) })),
        { label: 'Total, sans aide', value: euros(p.totalDepenses), strong: true },
        { label: 'Aide au logement de la CAF, estimation', value: p.cafEstimee > 0 ? `−${euros(p.cafEstimee)}` : 'Non incluse' },
      ]) + note(p.cafEstimee > 0
        ? `L’aide au logement est une estimation. Vérifie le montant exact sur caf.fr.`
        : `D’après ta situation, tu n’as pas droit à l’APL. Depuis le 1<sup>er</sup>&nbsp;juillet&nbsp;2026, hors UE, EEE et Suisse, il faut une bourse sur critères sociaux, une alternance ou un emploi. ${link(`${SITE}/blog/reforme-apl-etudiant-etranger-2026`, 'Voir le détail')}`), true)
      + section('Une seule fois, à la rentrée', amounts([
        { label: `Frais d’inscription, ${esc(p.niveauName)}`, value: euros(p.tuitionAnnual) },
        { label: 'CVEC', value: euros(CVEC_ANNUAL) },
        { label: 'Total', value: euros(p.tuitionAnnual + CVEC_ANNUAL), strong: true },
      ]) + note(`${p.paiement_frais === 'mensuel' ? 'Les frais se paient en une fois. La part mensuelle ci-dessus sert à préparer ton épargne. ' : ''}La CVEC se paie sur cvec.etudiant.gouv.fr, avec une exonération possible si tu es boursier. Hors UE, vérifie aussi sur le site de ton université si elle t’exonère des frais différenciés.`))
      + section('Et maintenant', linkRows(guides) + button(`${SITE}/simulateur`, 'Refaire le calcul') + question),
    reason: 'Tu reçois cet email car tu as demandé ce PDF sur',
  });
}

