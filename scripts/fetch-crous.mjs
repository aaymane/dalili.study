// Résidences CROUS par ville, depuis la liste officielle du réseau (données ouvertes, lecture seule, aucune clé).
// Écrit lib/data/crous-residences.json.   node scripts/fetch-crous.mjs
import { writeFileSync } from 'node:fs';

const DATASET = 'fr_crous_logement_france_entiere';
const HOST = 'https://data.enseignementsup-recherche.gouv.fr';
// centre de la ville et rayon (km) : les campus sont souvent dans une commune voisine
const CITIES = {
  Bordeaux: [44.8378, -0.5792, 10], Caen: [49.1829, -0.3707, 8], 'Clermont-Ferrand': [45.7772, 3.087, 8], Dijon: [47.322, 5.0415, 8],
  Grenoble: [45.1885, 5.7245, 9], Lille: [50.6292, 3.0573, 12], Lyon: [45.764, 4.8357, 11], Marseille: [43.2965, 5.3698, 14],
  Montpellier: [43.6108, 3.8767, 8], Nantes: [47.2184, -1.5536, 9], Nice: [43.7102, 7.262, 9], Paris: [48.8566, 2.3522, 7],
  Rennes: [48.1173, -1.6778, 8], Strasbourg: [48.5734, 7.7521, 8], Toulouse: [43.6047, 1.4442, 10],
};
const km = (a, b, c, d) => {
  const r = Math.PI / 180;
  return 12742 * Math.asin(Math.sqrt(Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2));
};
const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
// « Grenoble - Résidence Galilée » et « Boutonnet (Cité universitaire) » : on garde le nom, pas l'étiquette
const residence = (s) => {
  const name = clean(s).replace(/^[^-]+ - (?=R[ée]sidence)/, '').replace(/\s*\((R[ée]sidences? universitaires?|Cité universitaire|secteur[^)]*)\)/gi, '');
  return name === name.toUpperCase() ? name.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (l) => l.toUpperCase()) : name;
};
const place = (s) => clean(s).replace(/\s+cedex\b.*$/i, '').replace(/(\d{2}) (\d{3})\b(?= \D)/, '$1$2');

const res = await fetch(`${HOST}/api/explore/v2.1/catalog/datasets/${DATASET}/exports/json`);
if (!res.ok) throw new Error(`CROUS : ${res.status}`);
const all = await res.json();
const cities = {};
for (const [city, [lat, lon, radius]] of Object.entries(CITIES)) {
  const seen = new Set();
  cities[city] = all
    .filter((r) => r.geocalisation && km(lat, lon, r.geocalisation.lat, r.geocalisation.lon) <= radius)
    .map((r) => ({ name: residence(r.title), address: place(r.address) }))
    .filter((r) => r.name && r.address && !seen.has(r.name.toLowerCase()) && seen.add(r.name.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  console.log(city, cities[city].length, '|', cities[city].slice(0, 5).map((r) => `${r.name} (${r.address})`).join(' ; ').slice(0, 330));
}
writeFileSync(new URL('../lib/data/crous-residences.json', import.meta.url), `${JSON.stringify({ readOn: new Date().toISOString().slice(0, 10), source: `${HOST}/explore/dataset/${DATASET}/`, cities }, null, 1)}\n`);
