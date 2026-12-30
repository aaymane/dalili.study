// Effectifs et emploi après un master, université par université, depuis les données ouvertes du ministère.
// Écrit lib/data/universities-official.json. Lecture seule, aucune clé.   node scripts/fetch-universities.mjs
import { writeFileSync } from 'node:fs';

const API = 'https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets';
const ENROLMENT = 'fr-esr-statistiques-sur-les-effectifs-d-etudiants-inscrits-par-etablissement';
const JOBS = 'fr-esr-insersup';
// slug du site → nom exact dans les données du ministère
const NAMES = {
  'universite-de-bordeaux': 'Université de Bordeaux',
  'universite-de-nantes': 'Nantes Université',
  'universite-de-lille': 'Université de Lille',
  'sorbonne-universite': 'Sorbonne Université',
  'universite-lyon-1': 'Lyon-I Université Claude Bernard',
  'universite-toulouse-3': 'Université de Toulouse',
  'universite-de-montpellier': 'Université de Montpellier',
  'universite-de-strasbourg': 'Université de Strasbourg',
  'aix-marseille-universite': 'Aix-Marseille Université',
  'universite-cote-azur': "Université Côte d'Azur",
  'universite-rennes-1': 'Université de Rennes',
  'universite-grenoble-alpes': 'Université Grenoble Alpes',
  'universite-clermont-auvergne': 'Université Clermont Auvergne',
  'universite-bourgogne': 'Université Bourgogne Europe',
};

async function records(dataset, params) {
  const res = await fetch(`${API}/${dataset}/records?${new URLSearchParams(params)}`);
  if (!res.ok) throw new Error(`${dataset} : ${res.status} ${await res.text()}`);
  return (await res.json()).results;
}

const [{ annee_universitaire: year }] = await records(ENROLMENT, { select: 'annee_universitaire', group_by: 'annee_universitaire', order_by: 'annee_universitaire desc', limit: 1 });
const universities = {};
for (const [slug, name] of Object.entries(NAMES)) {
  const rows = await records(ENROLMENT, { where: `annee_universitaire="${year}" and etablissement_lib="${name}"`, limit: 5 });
  if (rows.length !== 1) throw new Error(`${name} : ${rows.length} ligne(s) pour ${year}`);
  const [r] = rows;
  const jobs = await records(JOBS, {
    select: 'uo_lib,promo,nb_sortants_18,tx_sortants_en_emploi_sal_fr_18',
    where: `id_paysage_actuel="${r.etablissement_id_paysage}" and type_diplome_long="Master LMD" and libelle_diplome="Tout master LMD" and dom_lib="Tous domaines disciplinaires" and nationalite="ensemble" and genre="ensemble" and regime_inscription="ensemble" and obtention_diplome="diplômé"`,
    limit: 50,
  }).catch((e) => (console.error(String(e).slice(0, 200)), []));
  const usable = jobs.filter((j) => Number(j.tx_sortants_en_emploi_sal_fr_18) > 0 && j.promo.length === 1).sort((a, b) => Number(b.promo[0]) - Number(a.promo[0]));
  const best = usable[0];
  universities[slug] = {
    name,
    students: r.effectif_sans_cpge,
    international: r.attrac_interne,
    master: best ? { cohort: Number(best.promo[0]), leavers: Number(best.nb_sortants_18), employed18: Number(best.tx_sortants_en_emploi_sal_fr_18) } : null,
  };
  console.log(slug, JSON.stringify(universities[slug]));
}
writeFileSync(new URL('../lib/data/universities-official.json', import.meta.url), `${JSON.stringify({ year, readOn: new Date().toISOString().slice(0, 10), enrolmentSource: `https://data.enseignementsup-recherche.gouv.fr/explore/dataset/${ENROLMENT}/`, jobsSource: `https://data.enseignementsup-recherche.gouv.fr/explore/dataset/${JOBS}/`, universities }, null, 2)}\n`);
