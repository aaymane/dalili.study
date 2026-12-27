#!/usr/bin/env node
// Couverture du parcours de l'app par l'assistant (audit P9, docs/AUDIT-ASSISTANT-2026-12.md). LECTURE SEULE.
//
// Dans l'app, le bouton « Explique-moi » de chaque étape envoie « Explique-moi : <titre de l'étape> » avec le
// pays de l'étudiant (« Explain to me: » et « اشرح لي: » dans les autres langues, titre toujours en français). Ce script rejoue exactement la recherche de l'assistant (lib/assistant/* via jiti :
// enrichissement, vecteurs Voyage, RPC match_content_chunks, classement par pays), pour chaque étape et
// chaque pays où l'étape existe, sans génération ni écriture en base.
//
// Pour chaque couple étape × pays :
//   - « refus »          : meilleur passage sous le seuil, l'étudiant lirait un refus ;
//   - « guide absent »   : le seuil passe, mais aucun des guides de la fiche de l'étape n'est retrouvé ;
//   - « ok »             : le seuil passe et au moins un guide de la fiche est retrouvé.
// Les étapes en « refus » ou « guide absent » sont les guides à écrire ou à compléter.
//
// Usage : node --env-file=.env.local scripts/assistant-journey-coverage.mjs [--json fichier]
// Sortie : tableau Markdown (aucune donnée personnelle), code de sortie 1 si une étape est en « refus ».

import fs from 'fs';
import path from 'path';
import createJiti from 'jiti';
import { createClient } from '@supabase/supabase-js';

const ROOT = process.cwd();
const jiti = createJiti(path.join(ROOT, 'scripts', 'assistant-journey-coverage.mjs'), { alias: { '@': ROOT }, interopDefault: true });
const { JOURNEY } = jiti(path.join(ROOT, 'lib', 'content', 'journey.ts'));
const hints = jiti(path.join(ROOT, 'lib', 'assistant', 'retrieval-hints.ts'));
const { embedQueries } = jiti(path.join(ROOT, 'lib', 'assistant', 'voyage.ts'));
const expand = hints.expandForRetrieval ?? hints.expandWithGlossary;

const arg = n => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : null; };
const THRESHOLD = Number(process.env.ASSISTANT_RELEVANCE_THRESHOLD) || 0.55;
const MATCH_COUNT = 6, MATCH_COUNT_WITH_COUNTRY = 12;
const COUNTRIES = [null, 'MA', 'DZ', 'TN', 'SN', 'LB', 'CI', 'CM'];

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

// Comme answer.ts : étape reconnue à son titre, description de l'étape (si cette version la gère), puis lexique.
const stepOf = q => hints.stepFromQuestion?.(q) ?? null;
const questions = JOURNEY.map(step => {
  const q = `Explique-moi : ${step.title}`;
  const recognised = stepOf(q);
  if (hints.stepFromQuestion && recognised?.id !== step.id) throw new Error(`Titre non reconnu : ${step.id}`);
  return expand(recognised ? hints.expandForStep(q, recognised) : q);
});
const embeddings = await embedQueries(questions);

const rows = [];
for (const [i, step] of JOURNEY.entries()) {
  // Comme answer.ts : 12 passages quand le pays est connu (avant filtrage), 6 gardés ensuite.
  const { data, error } = await supabase.rpc('match_content_chunks', { query_embedding: embeddings[i], match_count: MATCH_COUNT_WITH_COUNTRY });
  if (error) throw error;
  const all = [...data].sort((a, b) => b.similarity - a.similarity);
  for (const country of COUNTRIES) {
    if (country && step.countries && !step.countries.includes(country)) continue;
    const byCountry = hints.rankForCountry(all, country);
    const chunks = (hints.rankForStep ? hints.rankForStep(byCountry, hints.stepGuides(step, country)) : byCountry).slice(0, MATCH_COUNT);
    const top = chunks.reduce((max, c) => Math.max(max, c.similarity), 0);
    // Guides de la fiche : liste du pays puis liste par défaut, comme les actions de l'assistant (actions.ts).
    const expected = [...((country && step.guides[country]) || []), ...step.guides.default];
    const found = expected.filter(slug => chunks.some(c => c.slug === slug));
    const status = top < THRESHOLD ? 'refus' : expected.length && !found.length ? 'guide absent' : 'ok';
    rows.push({ step: step.id, title: step.title, country: country ?? '—', top: Number(top.toFixed(3)), topSlug: chunks[0]?.slug ?? null, expected, found, status });
  }
}

const byStep = new Map();
for (const r of rows) byStep.set(r.step, [...(byStep.get(r.step) ?? []), r]);
const lines = ['| Étape | Titre | Meilleur passage (min–max) | Pays en refus | Pays sans guide de la fiche |', '|---|---|---|---|---|'];
for (const [id, rs] of byStep) {
  const tops = rs.map(r => r.top);
  const refus = rs.filter(r => r.status === 'refus').map(r => r.country);
  const absent = rs.filter(r => r.status === 'guide absent').map(r => r.country);
  lines.push(`| ${id} | ${rs[0].title} | ${Math.min(...tops).toFixed(2)}–${Math.max(...tops).toFixed(2)} | ${refus.join(', ') || '—'} | ${absent.join(', ') || '—'} |`);
}
const counts = rows.reduce((m, r) => ({ ...m, [r.status]: (m[r.status] ?? 0) + 1 }), {});
console.log(`Seuil ${THRESHOLD} · ${JOURNEY.length} étapes · ${rows.length} couples étape × pays · ${JSON.stringify(counts)}\n`);
console.log(lines.join('\n'));
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify({ generatedAt: new Date().toISOString(), threshold: THRESHOLD, counts, rows }, null, 2));
process.exit(rows.some(r => r.status === 'refus') ? 1 : 0);
