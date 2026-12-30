// Loyers officiels par ville (Carte des loyers 2025, ANIL). Données et précautions : lib/data/rents-2025.json.
import rents from './data/rents-2025.json';

export interface OfficialRent { insee: string; name: string; low: number; high: number; lowArea?: string; highArea?: string }

export const OFFICIAL_RENTS: OfficialRent[] = rents.cities;
export const RENT_SOURCE = { url: rents.source, label: rents.label, credit: rents.credit, surface: rents.referenceSurface, verifiedAt: rents.verifiedAt };

export const getOfficialRent = (city: string) => OFFICIAL_RENTS.find((item) => item.name === city);
/** Loyer mensuel de l'appartement de référence, dans le secteur le moins cher de la ville. */
export const monthlyRent = (rent: OfficialRent, people = 1) => Math.round((rent.low * RENT_SOURCE.surface) / people);
/** Photo de la ville, au format attendu par components/Photo. */
export const cityPhoto = (city: string) =>
  `villes/${city.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-')}`;
