// Pays et questions proposées dans le chat du site. Les mêmes listes servent au serveur : ces questions
// reviennent souvent, leur réponse est gardée quelques heures (app/api/assistant/route.ts).
import type { CountryCode } from '@/lib/content/guides';

interface ChatCountry {
  code: CountryCode;
  /** Clé du billet (lib/trip.ts) et du drapeau (components/Flag.tsx). */
  key: string;
  label: string;
  at: string;
  since: string;
}

export const CHAT_COUNTRIES: ChatCountry[] = [
  { code: 'MA', key: 'maroc', label: 'Maroc', at: 'au Maroc', since: 'depuis le Maroc' },
  { code: 'DZ', key: 'algerie', label: 'Algérie', at: 'en Algérie', since: 'depuis l’Algérie' },
  { code: 'TN', key: 'tunisie', label: 'Tunisie', at: 'en Tunisie', since: 'depuis la Tunisie' },
  { code: 'SN', key: 'senegal', label: 'Sénégal', at: 'au Sénégal', since: 'depuis le Sénégal' },
  { code: 'CM', key: 'cameroun', label: 'Cameroun', at: 'au Cameroun', since: 'depuis le Cameroun' },
  { code: 'LB', key: 'liban', label: 'Liban', at: 'au Liban', since: 'depuis le Liban' },
  { code: 'CI', key: 'cote-ivoire', label: 'Côte d’Ivoire', at: 'en Côte d’Ivoire', since: 'depuis la Côte d’Ivoire' },
];

export function startersFor(code: CountryCode | null): string[] {
  const country = CHAT_COUNTRIES.find((c) => c.code === code);
  return [
    ...(country ? [`Quelle est la date limite Campus France ${country.at} ?`, `Quels documents pour le visa étudiant ${country.since} ?`] : ['Quelles sont les étapes pour étudier en France ?', 'Quel score au TCF faut-il pour Campus France ?']),
    'Quel est le montant du compte bloqué en 2026 ?',
    'Comment trouver un garant pour louer ?',
  ];
}

const FOLLOW_UPS: [RegExp, string[]][] = [
  [/compte-bloque|budget|bourse|moins-cheres/, ['Le compte bloqué est-il obligatoire pour le visa ?', 'Quel budget prévoir par mois en France ?']],
  [/visa/, ['Combien de temps faut-il pour obtenir le visa étudiant ?', 'Que faire si mon visa étudiant est refusé ?']],
  [/logement|garant|visale|caf/, ['Comment trouver un logement depuis l’étranger ?', 'Est-ce que j’ai droit à la CAF ?']],
  [/tcf|campus-?france|calendrier/, ['Comment préparer l’entretien Campus France ?', 'Qui est dispensé du TCF ?']],
  [/travail|alternance/, ['Combien d’heures puis-je travailler par an ?', 'Comment trouver une alternance en France ?']],
];
const EVERY_FOLLOW_UP = FOLLOW_UPS.flatMap(([, questions]) => questions);

/** Deux questions pour continuer, déduites des guides cités : aucun appel à l'IA. */
export function followUps(slugs: string[], asked: string[]): string[] {
  const ideas = slugs.flatMap((slug) => FOLLOW_UPS.find(([topic]) => topic.test(slug))?.[1] ?? []);
  return ideas.filter((q, i) => ideas.indexOf(q) === i && !asked.includes(q)).slice(0, 2);
}

export const isSuggested = (question: string, code: CountryCode | null) => startersFor(code).includes(question) || EVERY_FOLLOW_UP.includes(question);
