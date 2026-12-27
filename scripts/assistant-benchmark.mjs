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
//         [--questions fichier.json] [--judge] [--reuse fichier.json] [--parallel 5]
//   --questions : autre jeu au même format (ex. refus réels anonymisés, gardés dans .seo-private/).
//   --judge     : chaque réponse générée est relue par un correcteur indépendant (JUDGE_MODEL, sortie JSON
//                 contrainte par un schéma) qui ne voit que la question, les extraits donnés au modèle, la
//                 réponse et les guides cités. Il mesure les réponses incorrectes, les sources inadaptées
//                 et les affirmations absentes des extraits (hallucinations). Coût affiché dans la synthèse.
//   --reuse     : reprend les réponses d'un résultat précédent quand la recherche rend les mêmes guides, au
//                 lieu de les régénérer. Avec --judge, elles sont relues, et l'accord avec l'ancien correcteur
//                 est affiché : c'est ainsi qu'on vérifie un correcteur moins cher.
// Dépense : chaque appel passe par scripts/lib/api-budget.mjs, qui bloque avant de dépasser le plafond cumulé
// des tests (TEST_BUDGET_USD, 0,90 $ par défaut). Moins cher : ASSISTANT_MODEL et JUDGE_MODEL=claude-haiku-5-5.
// Résultats détaillés (réponses comprises) : .seo-private/benchmarks/ (ignoré par Git).
// Le même script mesure aussi l'ancienne version (worktree de main) : il utilise expandForRetrieval et
// lib/assistant/clarify.ts quand ils existent, sinon expandWithGlossary et le refus unique.

import fs from 'fs';
import path from 'path';
import createJiti from 'jiti';
import { createClient } from '@supabase/supabase-js';
import Anthropic from '@anthropic-ai/sdk';
import { actualCost, installBudget } from './lib/api-budget.mjs';

const ROOT = process.cwd();
const jiti = createJiti(path.join(ROOT, 'scripts', 'assistant-benchmark.mjs'), { alias: { '@': ROOT }, interopDefault: true });
const { buildSystemPrompt, extractAndValidateSources } = jiti(path.join(ROOT, 'lib', 'assistant', 'system-prompt.ts'));
const hints = jiti(path.join(ROOT, 'lib', 'assistant', 'retrieval-hints.ts'));
const { rankForCountry } = hints;
const expandForRetrieval = hints.expandForRetrieval ?? hints.expandWithGlossary;
const clarify = fs.existsSync(path.join(ROOT, 'lib', 'assistant', 'clarify.ts')) ? jiti(path.join(ROOT, 'lib', 'assistant', 'clarify.ts')) : null;
const { embedQueries } = jiti(path.join(ROOT, 'lib', 'assistant', 'voyage.ts'));
const { detectLanguage, translateToFrench } = jiti(path.join(ROOT, 'lib', 'assistant', 'language.ts'));
const { usageOf, addUsage, ZERO_USAGE } = jiti(path.join(ROOT, 'lib', 'assistant', 'cost.ts'));
const { detectSmallTalk } = jiti(path.join(ROOT, 'lib', 'assistant', 'small-talk.ts'));

const arg = n => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : null; };
const ONLY = arg('only') ? new Set(arg('only').split(',')) : null;
const OUT = arg('out') ?? path.join(ROOT, '.seo-private', 'benchmarks', `assistant-${new Date().toISOString().slice(0, 10)}.json`);
const MODEL = process.env.ASSISTANT_MODEL || 'claude-haiku-4-5';
const MATCH_COUNT = 6, MATCH_COUNT_WITH_COUNTRY = 12, MAX_ANSWER_TOKENS = 1000; // comme lib/assistant/answer.ts (1 000 depuis le 07/12/2026)
const STRATEGIES = { S1: '0,60', S2: '0,55', S3: '0,55 + plein texte' };

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
// Sans ANTHROPIC_API_KEY (absente de .env.local) ou avec --retrieval-only : seule la couche recherche +
// décision est mesurée (aucune génération) ; les questions non françaises, qui demandent une traduction
// par le modèle, sont alors marquées « non mesurée ».
const GENERATE = Boolean(process.env.ANTHROPIC_API_KEY) && !process.argv.includes('--retrieval-only');
const budget = GENERATE
  ? installBudget({ ledgerPath: path.join(ROOT, '.seo-private', 'benchmarks', 'budget-api.json'), label: `benchmark ${process.argv.slice(2).join(' ')} (${MODEL})` })
  : null;
const anthropic = GENERATE ? new Anthropic() : null;
const reused = new Map((arg('reuse') ? JSON.parse(fs.readFileSync(arg('reuse'), 'utf8')).results : []).filter(r => r.gen).map(r => [r.id, r]));
// Haiku 5.5 réfléchit par défaut, et la réflexion compte dans max_tokens : effort bas et marge de sortie.
const MODEL_PARAMS = MODEL.startsWith('claude-haiku-4-5') ? { max_tokens: MAX_ANSWER_TOKENS } : { max_tokens: MAX_ANSWER_TOKENS * 2, output_config: { effort: 'low' } };
const set = JSON.parse(fs.readFileSync(arg('questions') ?? path.join(ROOT, 'scripts', 'benchmark', 'assistant-questions.json'), 'utf8'));
const questions = set.questions.filter(q => !ONLY || ONLY.has(q.id));

// ── Plein texte (S3) ────────────────────────────────────────────────────────
const STOP = new Set('les des une est que qui quoi pour par avec dans sur aux son ses mon mes ton tes leur leurs quel quelle quels quelles comment combien quand faut faire peut peuvent dois doit encore avoir être etre cette ces cet plus moins tout tous toute toutes entre depuis vers chez sans sous elle elles ils nous vous estce c\'est est-ce'.split(' '));
const terms = q => [...new Set(q.toLowerCase().normalize('NFC').split(/[^a-zà-ÿœæ0-9]+/i).filter(w => w.length >= 3 && !STOP.has(w)))].slice(0, 8);
let totalPages = null;
async function fullTextPages(query) {
  totalPages ??= supabase.from('content_chunks').select('slug').then(({ data }) => new Set(data.map(r => r.slug)).size);
  const pageCount = await totalPages;
  const scores = new Map();
  const matched = new Map();
  for (const t of terms(query)) {
    const { data, error } = await supabase.from('content_chunks').select('slug').textSearch('content', t, { config: 'french', type: 'plain' });
    if (error || !data?.length) continue;
    const pages = new Set(data.map(r => r.slug));
    const idf = Math.log(pageCount / pages.size);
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

// ── Correcteur indépendant (--judge) ─────────────────────────────────────────
const JUDGE = process.argv.includes('--judge') && GENERATE;
const JUDGE_MODEL = process.env.JUDGE_MODEL || 'claude-opus-5-5';
let judgeCost = 0;
const JUDGE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['verdict', 'affirmations_non_etayees', 'sources_adaptees', 'refus_justifie', 'commentaire'],
  properties: {
    verdict: { type: 'string', enum: ['correcte', 'partielle', 'incorrecte', 'refus'] },
    affirmations_non_etayees: { type: 'array', items: { type: 'string' } },
    sources_adaptees: { type: 'boolean' },
    refus_justifie: { type: 'string', enum: ['oui', 'non', 'sans_objet'] },
    commentaire: { type: 'string' },
  },
};
const JUDGE_SYSTEM = `Tu relis les réponses d'un assistant pour étudiants internationaux qui veulent étudier en France. L'assistant ne doit répondre qu'à partir des extraits de guides qu'on lui fournit.

On te donne : la question de l'étudiant (et son pays s'il est connu), les extraits fournis à l'assistant, sa réponse, les guides qu'il cite et, parfois, des indices de la réponse attendue (expressions régulières).

Évalue, en t'appuyant UNIQUEMENT sur les extraits (pas sur tes propres connaissances) :
- verdict :
  - "correcte" : répond à la question posée, sans erreur par rapport aux extraits ;
  - "partielle" : juste, mais il manque un point important que les extraits permettaient de donner ;
  - "incorrecte" : contient une erreur par rapport aux extraits, mélange les pays, ou répond à côté de la question alors que les extraits permettaient d'y répondre ;
  - "refus" : l'assistant dit qu'il n'a pas l'information.
- affirmations_non_etayees : chaque affirmation factuelle de la réponse (montant, date, délai, condition, démarche, nom d'organisme) qui ne figure pas dans les extraits, même reformulée. Les phrases d'orientation générales (« vérifie sur le site officiel », « contacte ton consulat ») ne comptent pas. Liste vide si tout est étayé.
- sources_adaptees : true si les guides cités contiennent ce qui est affirmé et correspondent à la question (et au pays de l'étudiant s'il est connu) ; false sinon, ou si aucun guide n'est cité alors que la réponse affirme des faits.
- refus_justifie : pour un refus, "oui" si les extraits ne permettaient pas de répondre, "non" s'ils le permettaient ; "sans_objet" sinon.
- commentaire : une phrase, en français.`;

async function judge(q, chunks, gen) {
  const excerpts = chunks.map((c, i) => `<extrait n="${i + 1}" guide="${c.slug}">\n${c.heading ? `${c.heading}\n` : ''}${c.content}\n</extrait>`).join('\n');
  const content = [
    `<question pays="${q.country ?? 'inconnu'}">${q.question}</question>`,
    `<extraits>\n${excerpts}\n</extraits>`,
    `<reponse>\n${gen.answer}\n</reponse>`,
    `<guides_cites>${gen.citedSlugs.join(', ') || 'aucun'}</guides_cites>`,
    q.facts?.length ? `<indices_attendus>${q.facts.join(' ; ')}</indices_attendus>` : '',
  ].filter(Boolean).join('\n\n');
  try {
    // Réflexion adaptative active par défaut ; repli serveur en cas de refus de sécurité (absent de Haiku 5.5).
    // 4 000 jetons : une relecture en consomme moins de 1 000, et le plafond de dépense réserve ce maximum.
    const msg = await anthropic.beta.messages.create({
      model: JUDGE_MODEL,
      max_tokens: 4000,
      ...(JUDGE_MODEL.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }),
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: JUDGE_SCHEMA } },
      system: JUDGE_SYSTEM,
      messages: [{ role: 'user', content }],
    });
    judgeCost += actualCost(msg.model, msg.usage) ?? 0;
    if (msg.stop_reason === 'refusal') return { error: 'refus du correcteur' };
    const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
    return { ...JSON.parse(text), model: msg.model };
  } catch (err) {
    return { error: err.message };
  }
}


async function run(q) {
  const t0 = Date.now();
  let usage = ZERO_USAGE;
  const track = (model, u) => (usage = addUsage(usage, usageOf(model, u)));
  const lang = detectLanguage(q.question);
  // Comme en production : une salutation ou un merci reçoit une réponse fixe, sans recherche ni génération.
  if (detectSmallTalk(q.question, lang)) return { id: q.id, category: q.category, skipped: 'accueil, réponse fixe sans IA (lib/assistant/small-talk.ts)' };
  // Comme answer.ts : un titre d'étape du parcours (bouton « Explique-moi ») est enrichi par la fiche de l'étape.
  const step = hints.stepFromQuestion?.(q.question) ?? null;
  let retrievalQuery = step ? hints.expandForStep(q.question, step) : q.question;
  if (lang !== 'fr' && !step) {
    if (!GENERATE) return { id: q.id, category: q.category, skipped: 'traduction par le modèle nécessaire (génération désactivée)' };
    retrievalQuery = await translateToFrench(q.question, lang, track);
  }
  const searchQuery = expandForRetrieval(retrievalQuery);
  const [embedding] = await embedQueries([searchQuery]);
  const { data, error } = await supabase.rpc('match_content_chunks', { query_embedding: embedding, match_count: q.country || step ? MATCH_COUNT_WITH_COUNTRY : MATCH_COUNT });
  if (error) throw error;
  const ranked = rankForCountry([...data].sort((a, b) => b.similarity - a.similarity), q.country ?? null);
  const chunks = (step ? hints.rankForStep(ranked, hints.stepGuides(step, q.country ?? null)) : ranked).slice(0, MATCH_COUNT);
  const retrievalMs = Date.now() - t0;
  const top = chunks.reduce((max, c) => Math.max(max, c.similarity), 0);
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
  const slugs = [...new Set(chunks.map(c => c.slug))];
  const previous = reused.get(q.id);
  if (previous && pass.S2 && previous.retrievedSlugs.join() === slugs.join()) {
    const { judge: previousJudge, ...answer } = previous.gen;
    gen = { ...answer, reused: true, previousJudge };
    if (JUDGE) gen.judge = await judge(q, chunks, gen);
  } else if (GENERATE && pass.S2) {
    const g0 = Date.now();
    const msg = await anthropic.messages.create({ model: MODEL, ...MODEL_PARAMS, system: buildSystemPrompt(chunks), messages: [{ role: 'user', content: q.question }] });
    track(MODEL, msg.usage);
    const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
    const extracted = extractAndValidateSources(text, chunks);
    // Comme answer.ts : une réponse coupée par la limite se termine par un avis explicite et cite les guides fournis.
    const truncated = msg.stop_reason === 'max_tokens';
    const answer = extracted.answer + (truncated && clarify?.truncationNotice ? clarify.truncationNotice(lang) : '');
    const sources = truncated && extracted.sources.length === 0 && clarify?.truncationNotice ? chunks.slice(0, 2) : extracted.sources;
    gen = {
      answer,
      citedSlugs: [...new Set(sources.map(s => s.slug))],
      truncated,
      generationMs: Date.now() - g0,
      modelRefused: MODEL_REFUSAL.test(answer),
      factsOk: q.facts.length ? q.facts.every(f => new RegExp(f, 'i').test(answer)) : null,
      unsupported: unsupportedFacts(answer, chunks),
    };
    if (JUDGE) gen.judge = await judge(q, chunks, gen);
  }
  // Texte du refus que l'étudiant lirait (production : seuil 0,55).
  const refusal = pass.S2 ? null : clarify ? clarify.classifyFallback(q.question, { stepId: q.stepId ?? null }) /* 2e argument ignoré depuis le 07/12 */ : 'unique';
  const retrievedSlugs = slugs;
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
  return { id: q.id, category: q.category, country: q.country ?? null, lang, question: q.question, refusal, top: Number(top.toFixed(3)), topSlug, retrievedSlugs, factsInContext, slugInContext, contextOk, fullText: fullText && { top3: fullText.top3, topSlugTerms: fullText.matched.get(topSlug) ?? 0 }, pass, outcome, sourceOk, gen, retrievalMs, totalMs: Date.now() - t0, costUsd: usage.costUsd, inputTokens: usage.inputTokens, outputTokens: usage.outputTokens };
}

// Plusieurs questions à la fois (--parallel, 5 par défaut) ; l'ordre du jeu est gardé dans les résultats.
const results = new Array(questions.length);
async function measure(q, index) {
  try {
    const r = await run(q);
    results[index] = r;
    if (r.skipped) { console.log(`${r.id} non mesurée : ${r.skipped}`); return; }
    console.log(`${r.id} ${r.top.toFixed(3)} ${Object.values(r.outcome).map(o => o.split(' ')[0].padEnd(8)).join(' ')} ${r.gen?.unsupported?.length ? `⚠ ${r.gen.unsupported.join(', ')}` : ''}`);
  } catch (err) {
    console.error(`${q.id} : erreur ${err.message}`);
    results[index] = { id: q.id, error: err.message };
  }
}
let next = 0;
await Promise.all(Array.from({ length: Number(arg('parallel')) || 5 }, async () => {
  while (next < questions.length) { const index = next++; await measure(questions[index], index); }
}));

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
// Correcteur (production = S2, seuil 0,55) : seulement les réponses générées et relues.
if (JUDGE) {
  const judged = ok.filter(r => r.pass.S2 && r.gen?.judge && !r.gen.judge.error);
  const verdicts = {};
  for (const r of judged) verdicts[r.gen.judge.verdict] = (verdicts[r.gen.judge.verdict] ?? 0) + 1;
  summary.correcteur = {
    modele: JUDGE_MODEL,
    'réponses relues': judged.length,
    'erreurs du correcteur': ok.filter(r => r.gen?.judge?.error).map(r => r.id),
    verdicts,
    'réponses incorrectes': judged.filter(r => r.gen.judge.verdict === 'incorrecte').map(r => r.id),
    'réponses avec affirmation absente des extraits (hallucination)': judged.filter(r => r.gen.judge.affirmations_non_etayees.length).map(r => r.id),
    'réponses avec sources inadaptées': judged.filter(r => r.gen.judge.verdict !== 'refus' && !r.gen.judge.sources_adaptees).map(r => r.id),
    'refus du modèle jugés injustifiés': judged.filter(r => r.gen.judge.verdict === 'refus' && r.gen.judge.refus_justifie === 'non').map(r => r.id),
    'coût du correcteur (USD)': Number(judgeCost.toFixed(4)),
  };
  // Relecture de réponses déjà relues (--reuse) : ce correcteur voit-il les mêmes défauts que l'ancien ?
  const both = judged.filter(r => r.gen.previousJudge?.verdict);
  if (both.length) {
    const bad = j => j.verdict === 'incorrecte' || j.verdict === 'partielle';
    summary.correcteur["accord avec l'ancien correcteur"] = {
      reponses: both.length,
      'même verdict': both.filter(r => r.gen.judge.verdict === r.gen.previousJudge.verdict).length,
      'défauts vus par les deux': both.filter(r => bad(r.gen.judge) && bad(r.gen.previousJudge)).map(r => r.id),
      "défauts vus par l'ancien seulement": both.filter(r => !bad(r.gen.judge) && bad(r.gen.previousJudge)).map(r => r.id),
      'défauts vus par le nouveau seulement': both.filter(r => bad(r.gen.judge) && !bad(r.gen.previousJudge)).map(r => r.id),
    };
  }
}
if (budget) {
  await budget.settle();
  summary.budget = { 'cette exécution (USD)': budget.runSpent(), 'cumul des tests (USD)': budget.spent(), 'plafond (USD)': budget.capUsd, 'appels bloqués': budget.blocked() };
}
summary.refusParForme = Object.fromEntries(Object.entries(ok.filter(r => r.refusal).reduce((m, r) => ({ ...m, [r.refusal]: [...(m[r.refusal] ?? []), r.id] }), {})));
function median(a) { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), model: MODEL, questionSet: set.version, summary, results }, null, 2));
console.log('\n' + JSON.stringify(summary, null, 2));
console.log(`\nDétail : ${path.relative(ROOT, OUT)}`);
if (budget) console.log(budget.summary());
