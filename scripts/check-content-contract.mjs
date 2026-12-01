#!/usr/bin/env node
// Contrôle du contrat de l'API de contenu lue par l'application mobile (lecture seule).
// Usage : node scripts/check-content-contract.mjs [--base http://localhost:3000] [--update-baseline]
//   - formes de chaque JSON (miroir de dalili-app/src/data/content.ts) ;
//   - chaque guide cité par le parcours répond (guides/[slug]) et a la forme attendue ;
//   - références internes (chiffres, guides, étapes, lexique) ;
//   - dates Campus France : aucune échéance du parcours après la date limite officielle la plus précoce ;
//   - aucune clé retirée par rapport à scripts/contract/content-v1.baseline.json.
// --update-baseline réécrit la référence (à faire seulement pour un AJOUT, ou un retrait décidé et
// coordonné avec l'app). Sortie : 1 en cas d'erreur.

import fs from 'fs';
import path from 'path';
import { SHAPES, check, checkReferences, checkCampusFranceDates, snapshotKeys, checkBaseline } from './lib/content-contract.mjs';

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : def;
};
const BASE = arg('base', 'http://localhost:3000').replace(/\/$/, '');
const UPDATE = process.argv.includes('--update-baseline');
const BASELINE = path.join(process.cwd(), 'scripts', 'contract', 'content-v1.baseline.json');

async function get(p) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${BASE}/api/content/v1/${p}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt >= 2) throw new Error(`${p} : ${err.message}`);
    }
  }
}

const errors = [];
const warnings = [];
const t0 = Date.now();

const [manifest, journey, figures, cities, countries, glossary, tools] = await Promise.all(
  ['manifest.json', 'journey.json', 'figures.json', 'cities.json', 'countries.json', 'glossary.json', 'tools.json'].map(get),
);

check(manifest, SHAPES.manifest, 'manifest', errors);
check(journey, SHAPES.journey, 'journey', errors);
check(figures, SHAPES.figures, 'figures', errors);
check(cities, { $array: SHAPES.city }, 'cities', errors);
check(countries, { $array: SHAPES.country }, 'countries', errors);
check(glossary, { $array: SHAPES.term }, 'glossary', errors);
check(tools, SHAPES.tools, 'tools', errors);

if (errors.length === 0) {
  checkReferences({ journey, figures, manifest, glossary }, errors);
  checkCampusFranceDates(journey, errors, warnings);
  if (manifest.counts.guides !== manifest.guides.length) errors.push(`manifest.counts.guides (${manifest.counts.guides}) ≠ ${manifest.guides.length} guides listés`);
  if (tools.budget.cases.length === 0 || tools.budget.cases.some(c => !c.expected)) errors.push('tools.budget.cases : cas de test absents ou vides (l’app vérifie sa formule avec)');

  // Guides cités par le parcours : ils doivent répondre et avoir la forme complète.
  const slugs = [...new Set(journey.steps.flatMap(s => Object.values(s.guides).flat()).concat(journey.safety.guide))];
  for (const slug of slugs) {
    try {
      check(await get(`guides/${encodeURIComponent(slug)}`), SHAPES.guide, `guides/${slug}`, errors);
    } catch (err) {
      errors.push(`guides/${slug} : ${err.message}`);
    }
  }

  const current = snapshotKeys({ journey, figures, manifest, cities, countries, glossary, tools });
  if (UPDATE) {
    fs.mkdirSync(path.dirname(BASELINE), { recursive: true });
    fs.writeFileSync(BASELINE, JSON.stringify(current, null, 2) + '\n');
    console.log(`Référence réécrite : ${path.relative(process.cwd(), BASELINE)}`);
  } else if (fs.existsSync(BASELINE)) {
    checkBaseline(current, JSON.parse(fs.readFileSync(BASELINE, 'utf8')), errors);
  } else {
    errors.push(`référence absente : ${path.relative(process.cwd(), BASELINE)} (lancer avec --update-baseline)`);
  }
  console.log(`Contrat de l'API de contenu — ${BASE} — ${slugs.length} guides du parcours, ${journey.steps.length} étapes, ${Object.keys(figures.verified).length} chiffres vérifiés — ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

for (const w of warnings) console.log(`⚠️  ${w}`);
if (errors.length) {
  console.error(`✖ ${errors.length} écart(s) :`);
  for (const e of errors.slice(0, 50)) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('✔ Contrat respecté');
