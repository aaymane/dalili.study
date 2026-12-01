#!/usr/bin/env node
// Repère les affirmations sensibles sans source dans les contenus (content/**/*.mdx) : montants,
// pourcentages, durées réglementaires, statistiques. Lecture seule, rapport pour la relecture
// éditoriale (ce n'est pas un juge : une phrase signalée peut être juste, mais elle doit être sourcée
// ou passer par lib/data/regulatory-figures.ts).
// Usage : node scripts/check-claims.mjs [--page slug] [--json fichier] [--top 30]
//
// « Sourcé » = le paragraphe (ou l'élément de liste, la ligne de tableau) contient un lien externe,
// ou une mention explicite : « selon », « d'après », « source », « décret », « arrêté », « relevé le »,
// « service-public », « Legifrance ». Les montants égaux à une valeur de regulatory-figures.ts sont
// marqués « centralisé » (à remplacer par la source unique s'ils sont recopiés à la main).

import fs from 'fs';
import path from 'path';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const ONLY = arg('page', null);
const JSON_OUT = arg('json', null);
const TOP = Number(arg('top', 25));

const SP = '[\\s\\u00a0\\u202f]';
const NUM = `\\d{1,3}(?:${SP}?\\d{3})*(?:,\\d+)?`;
const PATTERNS = [
  { kind: 'montant', re: new RegExp(`${NUM}${SP}?(?:€|euros?\\b|MAD\\b|dirhams?\\b|DH\\b|TND\\b|DT\\b|DA\\b|DZD\\b|FCFA\\b|XAF\\b|XOF\\b|USD\\b|\\$)`, 'gi') },
  { kind: 'pourcentage', re: new RegExp(`${NUM}${SP}?%`, 'g') },
  { kind: 'durée légale', re: new RegExp(`${NUM}${SP}?(?:heures|h)(?:${SP}?(?:par|/)${SP}?an)\\b`, 'gi') },
  { kind: 'statistique', re: new RegExp(`(?:plus de|près de|environ|quelque)${SP}${NUM}${SP}(?:étudiants|candidats|places|inscrits|dossiers)`, 'gi') },
];
const SOURCED = /\]\(https?:\/\/|https?:\/\/|\bselon\b|d['’]apr[eè]s|\bsource\b|\bd[ée]cret\b|\barr[êe]t[ée]\b|relev[ée] le|service-public|legifrance/i;

function regulatoryValues() {
  const src = fs.readFileSync(path.join(process.cwd(), 'lib', 'data', 'regulatory-figures.ts'), 'utf8');
  const out = new Set();
  for (const m of src.matchAll(/value:\s*([\d.]+),\s*\n?\s*unit:\s*'([^']+)'/g)) out.add(`${Number(m[1])}|${m[2].replace('€/mois', '€').trim()}`);
  return out;
}
const REG = regulatoryValues();
const toNumber = s => Number(s.replace(/[\s  ]/g, '').replace(',', '.').replace(/[^\d.]/g, ''));

/** Découpe le corps en blocs : paragraphe, élément de liste, ligne de tableau, attribut KeyFacts. */
function blocks(body) {
  const out = [];
  const lines = body.split('\n');
  let para = [];
  const flush = () => { if (para.length) out.push(para.join(' ')); para = []; };
  for (const line of lines) {
    const t = line.trim();
    if (!t) { flush(); continue; }
    if (/^([-*]|\d+\.)\s|^\||^#{1,6}\s|^\s*f\d+=|^<\w|^>/.test(t)) { flush(); out.push(t); continue; }
    para.push(t);
  }
  flush();
  return out;
}

function scanFile(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '');
  const slug = path.basename(file, '.mdx');
  const kf = body.match(/<KeyFacts([\s\S]*?)\/>/);
  const kfSource = kf?.[1].match(/source="([^"]*)"/)?.[1] ?? null;
  const kfDated = kfSource ? /relev[ée]|\d{2}\/\d{2}\/\d{4}|\b(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s\d{4}/i.test(kfSource) : false;
  const claims = [];
  for (const b of blocks(body)) {
    const inKeyFacts = /^\s*f\d+=/.test(b);
    for (const { kind, re } of PATTERNS) {
      for (const m of b.matchAll(re)) {
        const value = m[0];
        const unit = /€|euro/i.test(value) ? '€' : (value.match(/MAD|TND|DZD|FCFA|XAF|%/i)?.[0] ?? '');
        const centralized = REG.has(`${toNumber(value)}|${unit}`) || REG.has(`${toNumber(value)}|€/mois`);
        const sourced = inKeyFacts ? kfDated : SOURCED.test(b);
        claims.push({ kind, value: value.replace(/[  ]/g, ' '), sourced, centralized, inKeyFacts, text: b.replace(/\s+/g, ' ').slice(0, 220) });
      }
    }
  }
  return { slug, file, keyFactsSource: kfSource, keyFactsDated: kf ? kfDated : null, claims };
}

const files = [];
for (const dir of ['blog', 'villes', 'universites']) {
  for (const f of fs.readdirSync(path.join('content', dir))) if (f.endsWith('.mdx')) files.push(path.join('content', dir, f));
}
const results = files.map(scanFile).filter(r => !ONLY || r.slug === ONLY);
const pages = results.map(r => ({
  slug: r.slug,
  total: r.claims.length,
  unsourced: r.claims.filter(c => !c.sourced).length,
  keyFacts: r.keyFactsSource === null ? 'aucun' : r.keyFactsDated ? 'source datée' : `source vague (« ${r.keyFactsSource.slice(0, 60)} »)`,
})).sort((a, b) => b.unsourced - a.unsourced);

const all = results.flatMap(r => r.claims);
console.log(`Affirmations sensibles : ${all.length} dans ${results.length} pages — ${all.filter(c => !c.sourced).length} sans source à proximité, dont ${all.filter(c => !c.sourced && c.centralized).length} égales à un chiffre centralisé.`);
console.log(`Encadrés « Points clés » : ${results.filter(r => r.keyFactsSource !== null).length} pages, dont ${results.filter(r => r.keyFactsSource !== null && !r.keyFactsDated).length} à la source vague (sans date de relevé).\n`);
for (const p of pages.slice(0, ONLY ? 1 : TOP)) console.log(`${String(p.unsourced).padStart(3)}/${String(p.total).padEnd(3)} ${p.slug}  ·  Points clés : ${p.keyFacts}`);
if (ONLY) {
  for (const c of results[0]?.claims ?? []) if (!c.sourced) console.log(`\n  [${c.kind}${c.centralized ? ', centralisé' : ''}${c.inKeyFacts ? ', Points clés' : ''}] ${c.value}\n    ${c.text}`);
}
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ generatedAt: new Date().toISOString(), pages, claims: results.map(r => ({ slug: r.slug, claims: r.claims.filter(c => !c.sourced) })) }, null, 2));
