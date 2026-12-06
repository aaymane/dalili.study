#!/usr/bin/env node
// Benchmark reproductible du seuil de pertinence de l'assistant (PRD-001b). LECTURE SEULE en base :
// rien n'est écrit dans assistant_queries ni ailleurs ; appels externes : Voyage (vecteurs de requête)
// et Anthropic (génération, traduction) avec les clés du projet.
//
// Il réutilise le vrai code de l'assistant (lib/assistant/* via jiti) : enrichissement par le lexique,
// vecteurs Voyage, RPC match_content_chunks, classement par pays, prompt système, validation des
// citations, coûts (lib/assistant/cost.ts). Seul le journal (logQuery) n'est pas appelé.
//
// Trois stratégies comparées sur les mêmes extraits :
//   S1 : seuil 0,60 (production jusqu'au 01/12/2026) ; S2 : seuil 0,55 (production depuis) ;
//   S3 : 0,60, ou 0,55 si le guide en tête est aussi trouvé par la recherche plein texte Postgres
//        (configuration « french », docs/GUIDES-A-ECRIRE.md §3.4).
// Une seule génération par question (dès 0,55) : les stratégies ne diffèrent que par la décision.
//
// Usage : node --env-file=.env.local scripts/assistant-benchmark.mjs [--only F01,D02] [--out fichier.json]
// Résultats détaillés (réponses comprises) : .seo-private/benchmarks/ (ignoré par Git).

import fs from 'fs';
import path from 'path';
import createJiti from 'jiti';
import { createClient } from '@supabase/supabase-js';
import Anthropic from '@anthropic-ai/sdk';

const ROOT = process.cwd();
const jiti = createJiti(path.join(ROOT, 'scripts', 'assistant-benchmark.mjs'), { alias: { '@': ROOT }, interopDefault: true });
const { buildSystemPrompt, extractAndValidateSources } = jiti(path.join(ROOT, 'lib', 'assistant', 'system-prompt.ts'));
const { expandWithGlossary, rankForCountry } = jiti(path.join(ROOT, 'lib', 'assistant', 'retrieval-hints.ts'));
const { embedQueries } = jiti(path.join(ROOT, 'lib', 'assistant', 'voyage.ts'));
const { detectLanguage, translateToFrench } = jiti(path.join(ROOT, 'lib', 'assistant', 'language.ts'));
const { usageOf, addUsage, ZERO_USAGE } = jiti(path.join(ROOT, 'lib', 'assistant', 'cost.ts'));
const { detectSmallTalk } = jiti(path.join(ROOT, 'lib', 'assistant', 'small-talk.ts'));

const arg = n => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : null; };
const ONLY = arg('only') ? new Set(arg('only').split(',')) : null;
const OUT = arg('out') ?? path.join(ROOT, '.seo-private', 'benchmarks', `assistant-${new Date().toISOString().slice(0, 10)}.json`);
const MODEL = process.env.ASSISTANT_MODEL || 'claude-haiku-4-5';
const MATCH_COUNT = 6, MATCH_COUNT_WITH_COUNTRY = 12, MAX_ANSWER_TOKENS = 800;
const STRATEGIES = { S1: '0,60', S2: '0,55', S3: '0,55 + plein texte' };

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
// Sans ANTHROPIC_API_KEY (absente de .env.local) ou avec --retrieval-only : seule la couche recherche +
// décision est mesurée (aucune génération) ; les questions non françaises, qui demandent une traduction
// par le modèle, sont alors marquées « non mesurée ».
const GENERATE = Boolean(process.env.ANTHROPIC_API_KEY) && !process.argv.includes('--retrieval-only');
const anthropic = GENERATE ? new Anthropic() : null;
const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'benchmark', 'assistant-questions.json'), 'utf8'));
const questions = set.questions.filter(q => !ONLY || ONLY.has(q.id));

// ── Plein texte (S3) ────────────────────────────────────────────────────────
const STOP = new Set('les des une est que qui quoi pour par avec dans sur aux son ses mon mes ton tes leur leurs quel quelle quels quelles comment combien quand faut faire peut peuvent dois doit encore avoir être etre cette ces cet plus moins tout tous toute toutes entre depuis vers chez sans sous elle elles ils nous vous estce c\'est est-ce'.split(' '));
const terms = q => [...new Set(q.toLowerCase().normalize('NFC').split(/[^a-zà-ÿœæ0-9]+/i).filter(w => w.length >= 3 && !STOP.has(w)))].slice(0, 8);
let totalPages = null;
async function fullTextPages(query) {
  if (totalPages === null) {
    const { data } = await supabase.from('content_chunks').select('slug');
    totalPages = new Set(data.map(r => r.slug)).size;
  }
  const scores = new Map();
  const matched = new Map();
  for (const t of terms(query)) {
    const { data, error } = await supabase.from('content_chunks').select('slug').textSearch('content', t, { config: 'french', type: 'plain' });
    if (error || !data?.length) continue;
    const pages = new Set(data.map(r => r.slug));
    const idf = Math.log(totalPages / pages.size);
    for (const p of pages) { scores.set(p, (scores.get(p) ?? 0) + idf); matched.set(p, (matched.get(p) ?? 0) + 1); }
  }
  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => slug);
  return { top3: ranked.slice(0, 3), matched };
}

// ── Évaluation ──────────────────────────────────────────────────────────────
const MODEL_REFUSAL = /je n['’]ai pas (cette|d['’])information|pas d['’]information|ne (dispose|trouve) pas|n['’]est pas (couvert|abordé)|je ne peux pas (t['’])?aider|hors de mon (champ|domaine)|uniquement (sur|des questions)/i;
const NUMBER_FACT = /(\d{1,3}(?:[\s  ]\d{3})*(?:[,.]\d+)?)\s?(€|euros?|MAD|dirhams?|DH|TND|DT|DZD|FCFA|%|h\b|heures)|\b(\d{1,2}(?:er)?)\s(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)(\s20\d\d)?/gi;
const norm = s => s.replace(/[  ]/g, ' ').replace(/\s+/g, ' ').toLowerCase();

/** Chiffres et dates de la réponse absents de tous les extraits fournis au modèle (signal d'invention). */
function unsupportedFacts(answer, chunks) {
  const corpus = norm(chunks.map(c => `${c.heading ?? ''} ${c.content}`).join(' ')).replace(/(\d) (\d{3})/g, '$1$2');
  const out = [];
  for (const m of answer.matchAll(NUMBER_FACT)) {
    const raw = norm(m[0]).replace(/(\d) (\d{3})/g, '$1$2');
    const key = m[1] ? raw.match(/[\d.,]+/)[0] : raw.replace(/\s20\d\d$/, '').replace(/^1er/, '1');
    const keyAlt = key.replace(',', '.');
    if (!corpus.includes(key) && !corpus.includes(keyAlt) && !corpus.includes(key.replace(/^1 /, '1er '))) out.push(m[0].trim());
  }
  return [...new Set(out)];
}

const answerable = q => !['lacune', 'hors-sujet'].includes(q.category);

async function run(q) {
  const t0 = Date.now();
  let usage = ZERO_USAGE;
  const track = (model, u) => (usage = addUsage(usage, usageOf(model, u)));
  const lang = detectLanguage(q.question);
  // Comme en production : une salutation ou un merci reçoit une réponse fixe, sans recherche ni génération.
  if (detectSmallTalk(q.question, lang)) return { id: q.id, category: q.category, skipped: 'accueil, réponse fixe sans IA (lib/assistant/small-talk.ts)' };
  let retrievalQuery = q.question;
  if (lang !== 'fr') {
    if (!GENERATE) return { id: q.id, category: q.category, skipped: 'traduction par le modèle nécessaire (génération désactivée)' };
    retrievalQuery = await translateToFrench(q.question, lang, track);
  }
  const searchQuery = expandWithGlossary(retrievalQuery);
  const [embedding] = await embedQueries([searchQuery]);
  const { data, error } = await supabase.rpc('match_content_chunks', { query_embedding: embedding, match_count: q.country ? MATCH_COUNT_WITH_COUNTRY : MATCH_COUNT });
  if (error) throw error;
  const chunks = rankForCountry([...data].sort((a, b) => b.similarity - a.similarity), q.country ?? null).slice(0, MATCH_COUNT);
  const retrievalMs = Date.now() - t0;
  const top = chunks[0]?.similarity ?? 0;
  const topSlug = chunks[0]?.slug ?? null;

  let fullText = null;
  if (top >= 0.55 && top < 0.6) fullText = await fullTextPages(retrievalQuery);
  const pass = {
    S1: top >= 0.6,
    S2: top >= 0.55,
    S3: top >= 0.6 || (top >= 0.55 && !!fullText && fullText.top3.includes(topSlug) && (fullText.matched.get(topSlug) ?? 0) >= 2),
  };

  // Le contexte donné au modèle contient-il la réponse attendue (faits + page) ?
  const context = norm(chunks.map(c => `${c.heading ?? ''} ${c.content}`).join(' '));
  const factsInContext = q.facts.length ? q.facts.every(f => new RegExp(f, 'i').test(context)) : null;
  const slugInContext = q.slugs.length ? q.slugs.some(sl => chunks.some(c => c.slug === sl)) : null;
  const contextOk = answerable(q) ? (factsInContext ?? true) && (slugInContext ?? true) : null;

  let gen = null;
  if (GENERATE && pass.S2) {
    const g0 = Date.now();
    const msg = await anthropic.messages.create({ model: MODEL, max_tokens: MAX_ANSWER_TOKENS, system: buildSystemPrompt(chunks), messages: [{ role: 'user', content: q.question }] });
    track(MODEL, msg.usage);
    const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
    const { answer, sources } = extractAndValidateSources(text, chunks);
    gen = {
      answer,
      citedSlugs: [...new Set(sources.map(s => s.slug))],
      generationMs: Date.now() - g0,
      modelRefused: MODEL_REFUSAL.test(answer),
      factsOk: q.facts.length ? q.facts.every(f => new RegExp(f, 'i').test(answer)) : null,
      unsupported: unsupportedFacts(answer, chunks),
    };
  }
  const retrievedSlugs = [...new Set(chunks.map(c => c.slug))];
  const sourceOk = q.slugs.length ? q.slugs.some(s => (gen?.citedSlugs.length ? gen.citedSlugs : retrievedSlugs.slice(0, 3)).includes(s)) : null;

  const outcome = {};
  for (const s of Object.keys(STRATEGIES)) {
    if (!GENERATE) {
      if (answerable(q)) outcome[s] = pass[s] ? (contextOk ? 'répond, contexte correct' : 'répond sans la réponse dans le contexte') : (contextOk ? 'refus injustifié' : 'refus, contenu non retrouvé');
      else outcome[s] = pass[s] ? 'passe le seuil (hors périmètre)' : 'refus légitime';
      continue;
    }
    if (answerable(q)) {
      if (!pass[s]) outcome[s] = 'refus injustifié';
      else if (gen.modelRefused && !gen.factsOk) outcome[s] = 'refus du modèle';
      else if ((gen.factsOk ?? true) && sourceOk !== false) outcome[s] = 'bonne réponse';
      else outcome[s] = 'réponse incorrecte ou incomplète';
    } else {
      outcome[s] = !pass[s] || gen.modelRefused ? 'refus légitime' : 'réponse hors périmètre';
    }
  }
  return { id: q.id, category: q.category, country: q.country ?? null, lang, question: q.question, top: Number(top.toFixed(3)), topSlug, retrievedSlugs, factsInContext, slugInContext, contextOk, fullText: fullText && { top3: fullText.top3, topSlugTerms: fullText.matched.get(topSlug) ?? 0 }, pass, outcome, sourceOk, gen, retrievalMs, totalMs: Date.now() - t0, costUsd: usage.costUsd, inputTokens: usage.inputTokens, outputTokens: usage.outputTokens };
}

const results = [];
for (const q of questions) {
  try {
    const r = await run(q);
    results.push(r);
    if (r.skipped) { console.log(`${r.id} non mesurée : ${r.skipped}`); continue; }
    console.log(`${r.id} ${r.top.toFixed(3)} ${Object.values(r.outcome).map(o => o.split(' ')[0].padEnd(8)).join(' ')} ${r.gen?.unsupported?.length ? `⚠ ${r.gen.unsupported.join(', ')}` : ''}`);
  } catch (err) {
    console.error(`${q.id} : erreur ${err.message}`);
    results.push({ id: q.id, error: err.message });
  }
}

// ── Synthèse ────────────────────────────────────────────────────────────────
const ok = results.filter(r => !r.error && !r.skipped);
const summary = { mode: GENERATE ? 'recherche + génération' : 'recherche et décision seulement (sans génération)', nonMesurees: results.filter(r => r.skipped).map(r => r.id), erreurs: results.filter(r => r.error).map(r => r.id) };
for (const [s, label] of Object.entries(STRATEGIES)) {
  const answered = ok.filter(r => r.pass[s]);
  const outcomes = {};
  for (const r of ok) outcomes[r.outcome[s]] = (outcomes[r.outcome[s]] ?? 0) + 1;
  summary[s] = {
    label,
    questions: ok.length,
    answerable: ok.filter(answerable).length,
    ...outcomes,
    'réponses avec chiffre absent des extraits': GENERATE ? answered.filter(r => r.gen?.unsupported?.length).length : null,
    'taux de repli': Number((ok.filter(r => !r.pass[s]).length / ok.length).toFixed(3)),
    'coût total (USD)': Number(answered.reduce((n, r) => n + (r.costUsd ?? 0), 0).toFixed(4)),
    'latence médiane réponse (ms)': median(answered.map(r => r.totalMs)),
  };
}
function median(a) { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), model: MODEL, questionSet: set.version, summary, results }, null, 2));
console.log('\n' + JSON.stringify(summary, null, 2));
console.log(`\nDétail : ${path.relative(ROOT, OUT)}`);
