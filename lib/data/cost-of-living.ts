// Coût d'un mois d'études : seule source des budgets affichés par le site.
// Campus France, « Le coût de la vie étudiante », mise à jour mars 2026, relevé le 29/12/2026.
// Chiffres « à titre indicatif ». Campus France précise que « dans les grandes métropoles les prix avoisinent souvent ceux de Paris ».
import { getOfficialRent, monthlyRent } from '@/lib/official-rent';

export type Range = readonly [number, number];

export const COST_SOURCE = {
  url: 'https://www.togo.campusfrance.org/system/files/medias/documents/2026-04/Co%C3%BBt%20de%20la%20vie%20en%20France%202026.pdf',
  label: 'Campus France, Le coût de la vie étudiante',
  updated: 'mars 2026',
  verifiedAt: '2026-12-29',
} as const;

interface Zone {
  crous: Range; residence: Range; studio: Range;
  /** Courses du mois, hors restaurant universitaire. */
  food: Range;
  /** Carte mensuelle de transport en commun. */
  transport: Range;
}

export const COST: { paris: Zone; regions: Zone } = {
  paris: { crous: [300, 650], residence: [550, 900], studio: [550, 1300], food: [220, 250], transport: [90.8, 90.8] },
  regions: { crous: [250, 500], residence: [300, 650], studio: [300, 900], food: [170, 210], transport: [20, 35] },
};

/** Entretien et hygiène (100 €), mutuelle et responsabilité civile (à partir de 20 €). */
export const DAILY: Range = [120, 120];

/** Téléphone et wifi : repère choisi par Dalili le 29/12/2026. Campus France publie un forfait dès 2 € et Internet de 20 à 50 €. */
export const PHONE_WIFI = 30;

export type Lodging = 'crous' | 'residence' | 'seul' | 'deux';

export const zoneOf = (city: string) => (city === 'Paris' ? COST.paris : COST.regions);

/** Loyer du mois. « Seul » et « à deux » : appartement de 1 ou 2 pièces de la ville (ANIL), par personne. */
export function lodgingRange(city: string, lodging: Lodging): Range {
  const zone = zoneOf(city);
  if (lodging === 'crous' || lodging === 'residence') return zone[lodging];
  const rent = getOfficialRent(city);
  const people = lodging === 'deux' ? 2 : 1;
  if (!rent) return [Math.round(zone.studio[0] / people), Math.round(zone.studio[1] / people)];
  const low = monthlyRent(rent, people);
  return [low, Math.max(low, monthlyRent({ ...rent, low: rent.high }, people))];
}

export interface Month {
  posts: { id: 'loyer' | 'courses' | 'transport' | 'reste' | 'telephone'; label: string; range: Range }[];
  total: Range;
}

/** Un mois complet, poste par poste, sans aucune aide. */
export function officialMonth(city: string, lodging: Lodging): Month {
  const zone = zoneOf(city);
  const posts: Month['posts'] = [
    { id: 'loyer', label: 'Loyer', range: lodgingRange(city, lodging) },
    { id: 'courses', label: 'Courses', range: zone.food },
    { id: 'transport', label: 'Transport', range: zone.transport },
    { id: 'reste', label: 'Hygiène et mutuelle', range: DAILY },
    { id: 'telephone', label: 'Téléphone et wifi', range: [PHONE_WIFI, PHONE_WIFI] },
  ];
  const sum = (i: 0 | 1) => Math.round(posts.reduce((all, post) => all + post.range[i], 0));
  return { posts, total: [sum(0), sum(1)] };
}

export const rangeLabel = ([low, high]: Range) => {
  const [a, b] = [Math.round(low), Math.round(high)].map((value) => value.toLocaleString('fr-FR'));
  return a === b ? `${a} €` : `${a}–${b} €`;
};

/** Montants texte des fiches ville, université, comparateur, emails et PDF. */
export function costFields(city: string) {
  const zone = zoneOf(city);
  const crous = officialMonth(city, 'crous').total;
  const alone = officialMonth(city, 'seul').total;
  return {
    costCrous: `${rangeLabel(zone.crous)}/mois`,
    costStudio: `${rangeLabel(lodgingRange(city, 'seul'))}/mois`,
    costColoc: `${rangeLabel(lodgingRange(city, 'deux'))}/mois`,
    costTransport: `${rangeLabel(zone.transport)}/mois`,
    costFood: `${rangeLabel(zone.food)}/mois`,
    monthlyBudgetMin: crous[0],
    monthlyBudgetMax: Math.max(crous[1], alone[1]),
  };
}

/** UNEF, classement des villes universitaires 2026 (27 août 2026) : étudiant type, loyer moyen du parc privé. Seules les villes publiées. */
export const UNEF_2026: Record<string, number> = {
  Paris: 1618.41, Nice: 1414.64, Lyon: 1331.47, Bordeaux: 1321.04, Marseille: 1279.37,
  Strasbourg: 1266.97, Toulouse: 1235.77, Lille: 1235.51, Montpellier: 1218.64, Caen: 1119.97,
};
