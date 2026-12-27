#!/usr/bin/env node
// Test de bout en bout de l'assistant : appelle le vrai answerQuestion (lib/assistant/answer.ts, site et app)
// et vérifie les événements reçus par l'étudiant. AUCUNE écriture en base : toute requête Supabase autre que la
// recherche (rpc/match_content_chunks) est interceptée, et la ligne de journal est contrôlée au lieu d'être écrite.
// Coût : environ 0,02 $, compté dans le plafond cumulé des tests (scripts/lib/api-budget.mjs).
// La panne (crédit épuisé) est simulée : aucun appel, 0 $.
//
// Usage : node --env-file=.env.local scripts/assistant-e2e.mjs [--free] [--only "Tunisie"]
//   --free : scénarios sans génération ; --only : scénarios dont le nom contient ce texte. Un échec affiche la réponse.

import assert from 'node:assert/strict';
import path from 'path';
import createJiti from 'jiti';
import { installBudget } from './lib/api-budget.mjs';

const ROOT = process.cwd();
const FREE = process.argv.includes('--free');
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const network = globalThis.fetch;

// Un seul scénario à la fois : ces variables décrivent le scénario en cours.
let logged = [];
let modelCalls = 0;
let outage = false;

const CREDIT_ERROR = JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API.' } });
async function guardedFetch(input, init) {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  if (url.hostname.endsWith('anthropic.com')) {
    if (outage) return new Response(CREDIT_ERROR, { status: 400, headers: { 'content-type': 'application/json' } });
    modelCalls += 1;
    return network(input, init);
  }
  if (url.pathname.startsWith('/rest/v1/') && url.pathname !== '/rest/v1/rpc/match_content_chunks') {
    const method = init?.method ?? 'GET';
    if (method === 'POST' && url.pathname === '/rest/v1/assistant_queries') {
      logged.push(JSON.parse(init.body));
      return new Response(null, { status: 201 });
    }
    throw new Error(`Écriture ou lecture non prévue bloquée : ${method} ${url.pathname}`);
  }
  return network(input, init);
}
const budget = installBudget({ ledgerPath: path.join(ROOT, '.seo-private', 'benchmarks', 'budget-api.json'), label: 'bout en bout', fetchImpl: guardedFetch });

const jiti = createJiti(path.join(ROOT, 'scripts', 'assistant-e2e.mjs'), { alias: { '@': ROOT }, interopDefault: true });
const { answerQuestion } = jiti(path.join(ROOT, 'lib', 'assistant', 'answer.ts'));
const { JOURNEY } = jiti(path.join(ROOT, 'lib', 'content', 'journey.ts'));
const stepTitle = JOURNEY.find(s => s.id === 'secu').title;

async function ask(input) {
  logged = [];
  modelCalls = 0;
  outage = Boolean(input.outage);
  const res = await answerQuestion({ history: [], channel: 'site', stream: false, country: null, stepId: null, ...input });
  const events = (await res.text()).trim().split('\n').map(l => JSON.parse(l));
  const of = type => events.filter(e => e.type === type);
  return { events, of, text: of('text').map(e => e.delta).join(''), slugs: (of('sources')[0]?.sources ?? []).map(s => s.slug), log: logged[0], modelCalls };
}

const noMarkers = r => assert.doesNotMatch(r.text, /SOURCES_USED|FLAGS:/, 'ligne technique visible');
const answered = r => {
  assert.equal(r.of('error').length, 0);
  assert.equal(r.of('fallback').length, 0);
  assert.ok(r.text.length > 80, 'réponse trop courte');
  assert.ok(r.slugs.length > 0, 'aucune source');
  assert.equal(r.log.fallback_triggered, false);
  noMarkers(r);
};
const unavailable = r => {
  assert.equal(r.of('error').length, 0, "l'étudiant ne doit pas voir l'erreur");
  const [fallback] = r.of('fallback');
  assert.ok(fallback.suggestions.length > 0, 'aucun guide proposé');
  assert.equal(r.log.model, 'unavailable');
  assert.equal(r.log.fallback_triggered, false);
};
const bourse = [
  { role: 'user', content: 'Comment obtenir une bourse pour étudier en France ?' },
  { role: 'assistant', content: 'Les bourses Eiffel et les bourses du gouvernement français sont les principales pistes.' },
];
const maroc = [
  { role: 'user', content: 'Combien coûtent les frais de dossier Campus France au Maroc ?' },
  { role: 'assistant', content: 'Au Maroc, les frais de dossier Campus France sont de 1 900 MAD.' },
];

const SCENARIOS = [
  { name: 'message vague : relance, sans Claude', free: true, input: { question: 'donnez-moi les étapes' }, check: r => { assert.equal(r.of('fallback').length, 1); assert.equal(r.modelCalls, 0); } },
  { name: 'frustration : réponse fixe, sans Claude', free: true, input: { question: 'trop nul' }, check: r => { assert.ok(r.text); assert.equal(r.log.model, 'small-talk'); assert.equal(r.modelCalls, 0); } },
  { name: 'crédit épuisé, site : guides proposés', free: true, input: { question: 'Combien coûte la CVEC ?', outage: true }, check: unavailable },
  { name: 'crédit épuisé, app en flux : guides proposés', free: true, input: { question: 'Combien coûte la CVEC ?', channel: 'app', stream: true, country: 'MA', outage: true }, check: unavailable },
  { name: 'crédit épuisé, question en anglais', free: true, input: { question: 'How much money do I need in a blocked account?', outage: true }, check: r => { if (r.log.model !== 'unavailable') assert.equal(r.log.fallback_triggered, true); assert.equal(r.of('error').length, 0); } },
  { name: "app, « Explique-moi » d'une étape, en flux", input: { question: `Explique-moi : ${stepTitle}`, channel: 'app', stream: true, country: 'MA', stepId: 'secu' }, check: r => { answered(r); assert.ok(r.of('text').length > 1, 'le texte doit arriver par morceaux'); assert.ok(r.slugs.includes('carte-vitale-etudiant-etranger-guide'), r.slugs.join()); } },
  { name: 'définition après un autre sujet : pas de reformulation', input: { question: "c'est quoi le compte bloqué ?", history: bourse }, check: r => { answered(r); assert.equal(r.modelCalls, 1); assert.ok(r.slugs.some(s => s.includes('compte-bloque')), r.slugs.join()); } },
  { name: 'suite de conversation : « et en Tunisie ? »', input: { question: 'et en Tunisie ?', history: maroc }, check: r => { answered(r); assert.equal(r.modelCalls, 2); assert.match(r.text, /TND|dinars?|DT/i); } },
  { name: 'suite de conversation : « et au Sénégal ? »', input: { question: 'et au Sénégal ?', history: maroc }, check: r => { answered(r); assert.match(r.text.replace(/[\u00a0\u202f]/g, ' '), /85 000/); } },
  { name: 'question en anglais : réponse en anglais', input: { question: 'How much money do I need in a blocked account for a French student visa?' }, check: r => { answered(r); assert.match(r.text, /\b(the|you|month)\b/i); } },
];

let failed = 0;
for (const s of SCENARIOS.filter(s => (!FREE || s.free) && (!ONLY || s.name.includes(ONLY)))) {
  let r;
  try {
    r = await ask(s.input);
    s.check(r);
    console.log(`✔ ${s.name}${r.slugs.length ? ` — ${r.slugs.slice(0, 2).join(', ')}` : ''}`);
  } catch (err) {
    failed += 1;
    console.log(`✖ ${s.name} : ${err.message.split('\n')[0]}`);
    if (r) console.log(`  recherche : ${r.log?.retrieval_query}\n  similarité : ${r.log?.top_similarity}\n  réponse : ${r.text || JSON.stringify(r.of('fallback')[0] ?? r.events)}`);
  }
}
await budget.settle();
console.log(`\n${failed ? `${failed} échec(s)` : 'Tout passe'}. ${budget.summary()}`);
process.exit(failed ? 1 : 0);
