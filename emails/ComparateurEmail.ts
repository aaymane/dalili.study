import { SITE, amounts, button, email, esc, link, linkRows, note, paragraph, question, section, ticket } from './components/EmailBase';

export interface VilleEmailData {
  nom: string;
  slug: string;
  budgetMin: number;
  budgetMax: number;
  avantages: string[];
  inconvenients: string[];
  avis: string;
  scoreBudget: number;
  scoreEmploi: number;
}

export interface ComparateurEmailProps {
  villes: VilleEmailData[];
  recommandation: string;
  recoVilleNom: string;
  photo?: string;
}

/** « Lyon, Lille ou Nice ? » */
export const villesTitle = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ou ${names[names.length - 1]} ?`);
/** Phrases entières seulement : jamais de texte coupé au milieu d'un mot. */
const opening = (text: string, max: number) => {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  return sentences.reduce((kept, sentence, index) => (index === 0 || (kept + sentence).length <= max ? kept + sentence : kept), '').trim();
};
const score = (value: number) => `${String(value).replace('.', ',')}&nbsp;/&nbsp;5`;

export const comparateurSubject = (p: ComparateurEmailProps) => `${villesTitle(p.villes.map((v) => v.nom))} Ton comparatif`.replace(/^([^?]+) Ton comparatif$/, '$1 : ton comparatif');

export const comparateurText = (p: ComparateurEmailProps) => `${villesTitle(p.villes.map((v) => v.nom))}

${p.recommandation}

${p.villes.map((v) => `${v.nom} : ${v.budgetMin} à ${v.budgetMax} € par mois. Guide : ${SITE}/villes/${v.slug}`).join('\n')}

Le PDF complet est joint à cet email. Pour comparer d’autres villes : ${SITE}/comparer

L’équipe Dalili`;

const list = (sign: string, items: string[]) => items.map((item) => paragraph(`<strong>${sign}</strong>&nbsp; ${esc(item)}`, 'margin-bottom:7px;font-size:15px')).join('');

export const renderComparateurEmail = (p: ComparateurEmailProps) => email({
  subject: esc(comparateurSubject(p)),
  preview: `Notre choix : ${esc(p.recoVilleNom)}.`,
  title: esc(villesTitle(p.villes.map((v) => v.nom))).replace(/-/g, '&#8209;').replace(/ \?/, '&nbsp;?'),
  lead: 'L’essentiel pour choisir. Le PDF joint compare tout en détail.',
  image: p.photo ? { file: p.photo, alt: `Une étudiante de dos regarde ${esc(p.recoVilleNom)}` } : undefined,
  body: ticket(['Départ', 'Chez toi'], ['Arrivée', esc(p.recoVilleNom)], { label: 'Notre choix', value: esc(p.recoVilleNom), big: true })
    + section('Pourquoi', paragraph(esc(p.recommandation)), true)
    + p.villes.map((v) => section(esc(v.nom), amounts([
      { label: 'Budget par mois', value: `${v.budgetMin} à ${v.budgetMax}&nbsp;€` },
      { label: 'Note budget', value: score(v.scoreBudget) },
      { label: 'Note emploi et stage', value: score(v.scoreEmploi) },
    ]) + `<div style="height:12px;line-height:12px;font-size:0">&nbsp;</div>` + list('+', v.avantages.slice(0, 3)) + list('−', v.inconvenients.slice(0, 2))
      + note(esc(opening(v.avis, 240))) + note(link(`${SITE}/villes/${v.slug}`, `Le guide de ${esc(v.nom)}`)))).join('')
    + section('Et maintenant', linkRows([
      { href: `${SITE}/blog/budget-mensuel-etudiant-etranger-france-2026`, title: 'Ton budget mensuel en France' },
      { href: `${SITE}/blog/logement-crous-etudiant-etranger-demande`, title: 'Demander un logement CROUS' },
      { href: `${SITE}/blog/trouver-logement-france-depuis-etranger`, title: 'Trouver un logement avant d’arriver' },
      { href: `${SITE}/blog/caf-etudiant-etranger-delais-documents-erreurs`, title: 'CAF : délais, documents, erreurs' },
    ]) + button(`${SITE}/comparer`, 'Comparer d’autres villes') + question),
  reason: 'Tu reçois cet email car tu as demandé ce PDF sur',
});
