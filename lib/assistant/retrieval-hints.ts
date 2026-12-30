// Retrieval-only hints. Nothing here ever reaches the generation prompt as a
// "fact": these only change WHICH chunks are retrieved and in what order.
//
//   1. expandWithGlossary() — short, rare words ("CEF", "apostille", "Vitale")
//      embed poorly on their own. 4 of the 58 refusals in assistant_queries
//      were plain "c'est quoi X ?" questions about lexicon terms. Appending the
//      term's full name and plain definition gives the embedding something to hold on to.
//   2. rankForCountry() — app requests carry the student's country. Guides for
//      ANOTHER country are dropped (a Moroccan student must never get the
//      Tunisian visa fees), and guides for THEIR country get a small boost.
//   3. expandWithPlaces() (07/12/2026) — a short message naming a city or a
//      country that has its own guide ("Caen", "combien coûte Bordeaux",
//      "aller en France depuis le Maroc") embeds poorly: "Caen" alone scored
//      0.32 although etudier-a-caen is indexed. Appending what that guide is
//      about gives the embedding something to hold on to.
// The lexicon match also tolerates frequent misspellings seen in real messages
// ("bloquage", "apostillie") and plurals, through TERM_ALIASES and stem().

import type { CountryCode } from '@/lib/content/guides';
import { GLOSSARY, type Term } from '@/lib/content/glossary';
import { JOURNEY } from '@/lib/content/journey';

const COUNTRY_BOOST = 0.03;

// Slug markers of country-specific guides. Kept as slug patterns (not a read of
// content/blog) so the serverless function never depends on the filesystem.
const COUNTRY_SLUG_MARKERS: Record<CountryCode, RegExp> = {
  MA: /maroc|marocain/,
  DZ: /algeri/,
  TN: /tunisi/,
  SN: /senegal|dakar/,
  LB: /liban/,
  CI: /cote-ivoire|ivoirien/,
  CM: /cameroun/,
};

export function isCountryCode(value: unknown): value is CountryCode {
  return typeof value === 'string' && Object.hasOwn(COUNTRY_SLUG_MARKERS, value);
}

export function countryOfSlug(slug: string): CountryCode | null {
  for (const [code, re] of Object.entries(COUNTRY_SLUG_MARKERS) as [CountryCode, RegExp][]) {
    if (re.test(slug)) return code;
  }
  return null;
}

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** "comptes bloqués" and "compte bloqué" match the same entry. */
const stem = (word: string) => (word.length > 3 ? word.replace(/s$/, '') : word);
const phrase = (s: string) => ` ${normalize(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(stem).join(' ')} `;

// Frequent spellings of lexicon terms, seen in real messages or obvious variants.
// Key: the variant as students write it; value: the GLOSSARY term it means.
const TERM_ALIASES: Record<string, string> = {
  'compte de blocage': 'Compte bloqué',
  'compte de bloquage': 'Compte bloqué',
  'compte bloquage': 'Compte bloqué',
  'compte bloquee': 'Compte bloqué',
  bloquage: 'Compte bloqué',
  'compte bancaire bloque': 'Compte bloqué',
  apostillie: 'Apostille',
  apostiller: 'Apostille',
  apostile: 'Apostille',
  campusfrance: 'Campus France',
  'campus frans': 'Campus France',
  'compus france': 'Campus France',
  'titre de sejours': 'Titre de séjour',
  'carte de sejour': 'Titre de séjour',
  'vls ts': 'VLS-TS',
  vlsts: 'VLS-TS',
  'carte vital': 'Carte Vitale',
  'securite social': 'Sécurité sociale',
  secu: 'Sécurité sociale',
  garent: 'Garant',
  garand: 'Garant',
  visal: 'Visale',
  perfecture: 'Préfecture',
  prefectur: 'Préfecture',
  mutuel: 'Mutuelle',
  cevec: 'CVEC',
};

const GLOSSARY_KEYS = [
  ...GLOSSARY.map(t => ({ key: phrase(t.term), term: t })),
  ...Object.entries(TERM_ALIASES).flatMap(([alias, name]) => {
    const term = GLOSSARY.find(t => t.term === name);
    return term ? [{ key: phrase(alias), term }] : [];
  }),
];

/**
 * "c quoi CEF ?" → "c quoi CEF ? (CEF : Centre pour les études en France. <définition simple>)".
 * The plain definition matters for terms without a full name: "compte bloqué" alone
 * stayed under the relevance gate although a whole guide is about it.
 */
export function expandWithGlossary(query: string): string {
  const q = phrase(query);
  const hits: Term[] = [];
  for (const { key, term } of GLOSSARY_KEYS) {
    if (q.includes(key) && !hits.includes(term)) hits.push(term);
    if (hits.length === 2) break;
  }
  if (hits.length === 0) return query;
  return `${query} (${hits.map(t => `${t.full ? `${t.term} : ${t.full}.` : `${t.term} :`} ${t.simple}`).join(' ; ')})`;
}

// Cities with an indexed guide (etudier-a-<slug>, checked in content_chunks on 07/12/2026).
const CITIES: Record<string, string> = {
  bordeaux: 'Bordeaux', caen: 'Caen', clermont: 'Clermont-Ferrand', dijon: 'Dijon', grenoble: 'Grenoble',
  lille: 'Lille', lyon: 'Lyon', marseille: 'Marseille', montpellier: 'Montpellier', nantes: 'Nantes', nice: 'Nice',
  paris: 'Paris', rennes: 'Rennes', strasbourg: 'Strasbourg', toulouse: 'Toulouse',
};

// Countries with their own guides (COUNTRY_SLUG_MARKERS), with the French article.
const COUNTRIES: Record<string, string> = {
  maroc: 'le Maroc', morocco: 'le Maroc', marocain: 'le Maroc', marocaine: 'le Maroc',
  algerie: "l'Algérie", algeria: "l'Algérie", algerien: "l'Algérie", algerienne: "l'Algérie",
  tunisie: 'la Tunisie', tunisia: 'la Tunisie', tunisien: 'la Tunisie', tunisienne: 'la Tunisie',
  senegal: 'le Sénégal', senegalais: 'le Sénégal', senegalaise: 'le Sénégal',
  ivoire: "la Côte d'Ivoire", ivoirien: "la Côte d'Ivoire", ivoirienne: "la Côte d'Ivoire",
  cameroun: 'le Cameroun', cameroon: 'le Cameroun', camerounais: 'le Cameroun', camerounaise: 'le Cameroun',
  liban: 'le Liban', lebanon: 'le Liban', libanais: 'le Liban', libanaise: 'le Liban',
};

const PLACE_MAX_WORDS = 8;

function placesIn(query: string): { city: string | null; country: string | null } {
  const words = normalize(query).replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
  // "Nice" is also an English adjective: only the capitalised form counts as the city.
  const city = words.map(w => CITIES[w]).find(c => c && (c !== 'Nice' || /\bNice\b/.test(query))) ?? null;
  const country = words.map(w => COUNTRIES[w]).find(Boolean) ?? null;
  return { city, country };
}

/** Does the message name a city or a country that has its own guide? */
export function mentionsPlace(query: string): boolean {
  const { city, country } = placesIn(query);
  return Boolean(city || country);
}

/**
 * "Caen" → "Caen (étudier à Caen : coût de la vie, logement, universités)".
 * Only for short messages (a long question already embeds well) and only when the
 * lexicon found nothing, so the two hints never pile up.
 */
export function expandWithPlaces(query: string): string {
  if (normalize(query).split(/[^a-z0-9]+/).filter(Boolean).length > PLACE_MAX_WORDS) return query;
  const { city, country } = placesIn(query);
  // "l'université de Toulouse" has its own guide: a city hint would pull the city guide above it.
  const aboutSchool = /\b(universit\w*|fac|facult\w*|ecole|iut|insa|campus|sciences po)\b/.test(normalize(query));
  const hints = [
    city && !aboutSchool && `étudier à ${city} : coût de la vie, logement, universités`,
    country && `étudier en France depuis ${country} : Campus France, visa étudiant`,
  ].filter(Boolean);
  return hints.length ? `${query} (${hints.join(' ; ')})` : query;
}

// App buttons on a step card (dalili-app, StepDetail.tsx): « Explique-moi : <titre> » in the three
// app languages (step.explain), and the bare title for steps without a link or a guide. Titles are
// served in French by journey.json whatever the app language.
const STEP_PREFIX = /^\s*(?:explique[- ]moi|explain(?: to me)?|اشرح لي)\s*:\s*/i;
const titleKey = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const STEP_BY_TITLE = new Map(JOURNEY.map(step => [titleKey(step.title), step]));

export type JourneyStepRef = (typeof JOURNEY)[number];

/**
 * The journey step a message is about, recognised from its title only. `context.stepId` cannot be
 * used for this: the app sends the student's CURRENT step (useAssistant.ts), not the step whose
 * card was opened, so "Explique-moi : Ta ligne téléphone française" may arrive with stepId "visa".
 */
export function stepFromQuestion(question: string): JourneyStepRef | null {
  return STEP_BY_TITLE.get(titleKey(question.replace(STEP_PREFIX, ''))) ?? null;
}

/**
 * Step titles are written to motivate, not to be searched: "Trouve ton premier toit" scored 0.44
 * although two housing guides are indexed, and 70 of 184 step × country pairs fell under the gate
 * (scripts/assistant-journey-coverage.mjs, 07/12/2026). The step's own tags, one-liner and lexicon
 * terms, written by the team in lib/content/journey.ts, say what the step is about. Only for a
 * message that is exactly a step title (with or without the button's prefix): a free question is
 * left untouched.
 */
export function expandForStep(question: string, step: JourneyStepRef): string {
  const about = [step.tags.join(', ').toLowerCase(), step.oneLiner, ...(step.terms ?? [])].join(' ');
  return `${question} (${about})`;
}

const STEP_BOOST = 0.05;

/** Guides the team attached to a step: the student's country list first, then the default list (as actions.ts). */
export function stepGuides(step: JourneyStepRef, country: CountryCode | null | undefined): string[] {
  return [...((country && step.guides[country]) || []), ...step.guides.default];
}

/**
 * Step messages only: the guides curated for the step are ranked first when they are close enough.
 * Without it, "Ton autorisation d'entrer en France" for an Algerian student ranked the OFII
 * validation guide above the Algerian visa guide attached to the step. Order only: similarities are
 * left untouched, so the relevance gate never passes thanks to this boost.
 */
export function rankForStep<T extends { slug: string; similarity: number }>(chunks: T[], guides: string[]): T[] {
  if (guides.length === 0) return chunks;
  const score = (c: T) => c.similarity + (guides.includes(c.slug) ? STEP_BOOST : 0);
  return [...chunks].sort((a, b) => score(b) - score(a));
}

/** Retrieval query: lexicon first, places when the lexicon found nothing. */
export function expandForRetrieval(query: string): string {
  const withGlossary = expandWithGlossary(query);
  return withGlossary !== query ? withGlossary : expandWithPlaces(query);
}

/** Drops other countries' guides, boosts the student's own. No country → unchanged. */
export function rankForCountry<T extends { slug: string; similarity: number }>(chunks: T[], country: CountryCode | null | undefined): T[] {
  if (!country) return chunks;
  return chunks
    .filter(c => {
      const own = countryOfSlug(c.slug);
      return own === null || own === country;
    })
    .map(c => (countryOfSlug(c.slug) === country ? { ...c, similarity: c.similarity + COUNTRY_BOOST } : c))
    .sort((a, b) => b.similarity - a.similarity);
}

// City and university guides all hold the same questions ("Peut-on travailler pendant ses études à Rennes ?"). On a
// general question they filled the first places and pushed out the guide that answers it (30/12/2026).
const PLACE_SLUG = /^etudier-a-|universite/;
const PLACE_WORDS: [RegExp, RegExp][] = [
  [/bourgogne/, /dijon|bourgogne/],
  [/clermont/, /clermont|auvergne/],
  [/cote-azur|nice/, /\bnice\b|cote d.?azur/],
  [/sorbonne|paris/, /paris|sorbonne/],
  [/marseille/, /marseille|\baix\b|\bamu\b/],
];
const LOCAL_PENALTY = 0.06;

/** Guides about a city or a country the student did not name go after the general ones. Order only: scores are unchanged. */
export function rankForPlaces<T extends { slug: string; similarity: number }>(chunks: T[], asked: string, country?: CountryCode | null): T[] {
  const text = normalize(asked);
  const isElsewhere = (slug: string): boolean => {
    const own = countryOfSlug(slug);
    if (own) return own !== country && !COUNTRY_SLUG_MARKERS[own].test(text.replace(/\s+(d.)?/g, '-'));
    if (!PLACE_SLUG.test(slug)) return false;
    const known = PLACE_WORDS.find(([place]) => place.test(slug));
    const words = known?.[1] ?? new RegExp(slug.replace(/^etudier-a-|^universite-(de-)?|-\d+$|-alpes$/g, ''));
    return !words.test(text);
  };
  const score = (c: T) => c.similarity - (isElsewhere(c.slug) ? LOCAL_PENALTY : 0);
  return [...chunks].sort((a, b) => score(b) - score(a));
}

/** The question names a country other than the student's own. */
export function namesAnotherCountry(question: string, country: CountryCode | null | undefined): boolean {
  if (!country) return false;
  const text = normalize(question).replace(/\s+(d.)?/g, '-');
  const named = (Object.keys(COUNTRY_SLUG_MARKERS) as CountryCode[]).filter(code => COUNTRY_SLUG_MARKERS[code].test(text));
  return named.length > 0 && !named.includes(country);
}
