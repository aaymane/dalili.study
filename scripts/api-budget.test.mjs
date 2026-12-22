import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { actualCost, installBudget, usageFromStream, worstCaseCost } from './lib/api-budget.mjs';

const URL_MESSAGES = 'https://api.anthropic.com/v1/messages';
const request = (extra = {}) => ({ method: 'POST', body: JSON.stringify({ model: 'claude-haiku-4-5', max_tokens: 1000, messages: [{ role: 'user', content: 'x'.repeat(200) }], ...extra }) });
const reply = usage => new Response(JSON.stringify({ model: 'claude-haiku-4-5', usage }), { status: 200 });

async function withBudget(options, run) {
  const original = globalThis.fetch;
  const ledgerPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'budget-')), 'budget.json');
  try {
    await run(opts => installBudget({ ledgerPath, ...options, ...opts }), ledgerPath);
  } finally {
    globalThis.fetch = original;
  }
}

test('coût réel : entrée, sortie, cache', () => {
  assert.equal(actualCost('claude-haiku-4-5', { input_tokens: 1000, output_tokens: 200 }), 0.002);
  assert.equal(actualCost('claude-haiku-4-5', { input_tokens: 0, cache_creation_input_tokens: 1000, cache_read_input_tokens: 1000, output_tokens: 0 }), 0.00135);
  assert.equal(actualCost('modele-inconnu', { input_tokens: 1 }), null);
});

test('le majorant dépasse toujours le coût réel, et un modèle sans tarif est refusé', () => {
  const body = JSON.parse(request().body);
  assert.ok(worstCaseCost(body) > actualCost('claude-haiku-4-5', { input_tokens: 70, output_tokens: 1000 }));
  assert.throws(() => worstCaseCost({ ...body, model: 'modele-inconnu' }), /tarif/);
});

test('le cumul est conservé entre deux exécutions et bloque avant de dépasser', async () => {
  await withBudget({ capUsd: 0.012 }, async (install, ledgerPath) => {
    let calls = 0;
    const fetchImpl = async () => { calls += 1; return reply({ input_tokens: 1000, output_tokens: 900 }); }; // 0,0055 $
    const first = install({ fetchImpl });
    await globalThis.fetch(URL_MESSAGES, request());
    await first.settle();
    assert.equal(first.spent(), 0.0055);

    const second = install({ fetchImpl });
    await globalThis.fetch(URL_MESSAGES, request());
    await second.settle();
    assert.equal(second.spent(), 0.011);
    await assert.rejects(() => globalThis.fetch(URL_MESSAGES, request()), /Plafond/);
    assert.equal(calls, 2, "l'appel bloqué ne part pas");
    assert.equal(JSON.parse(fs.readFileSync(ledgerPath, 'utf8')).spentUsd, 0.011);
  });
});

test('appels simultanés : la réserve empêche de dépasser ensemble', async () => {
  await withBudget({ capUsd: 0.006 }, async install => {
    const budget = install({ fetchImpl: async () => reply({ input_tokens: 100, output_tokens: 10 }) });
    const results = await Promise.allSettled([1, 2, 3].map(() => globalThis.fetch(URL_MESSAGES, request())));
    await budget.settle();
    assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
    assert.equal(budget.blocked(), 2);
  });
});

test('une erreur de l’API ne compte rien, et les autres hôtes passent sans contrôle', async () => {
  await withBudget({ capUsd: 0.01 }, async install => {
    const budget = install({ fetchImpl: async () => new Response('{}', { status: 400 }) });
    assert.equal((await globalThis.fetch(URL_MESSAGES, request())).status, 400);
    assert.equal((await globalThis.fetch('https://api.voyageai.com/v1/embeddings', { method: 'POST', body: '{}' })).status, 400);
    await budget.settle();
    assert.equal(budget.spent(), 0);
  });
});

test('flux : usage de message_start puis de message_delta', async () => {
  const sse = [
    'event: message_start',
    `data: ${JSON.stringify({ type: 'message_start', message: { model: 'claude-haiku-4-5', usage: { input_tokens: 1000, output_tokens: 1 } } })}`,
    `data: ${JSON.stringify({ type: 'message_delta', delta: {}, usage: { output_tokens: 200 } })}`,
    '',
  ].join('\n');
  assert.deepEqual(usageFromStream(sse).usage, { input_tokens: 1000, output_tokens: 200 });
  await withBudget({ capUsd: 0.01 }, async install => {
    const budget = install({ fetchImpl: async () => new Response(sse, { status: 200 }) });
    await globalThis.fetch(URL_MESSAGES, request({ stream: true }));
    await budget.settle();
    assert.equal(budget.spent(), 0.002);
  });
});

test('une seconde exécution payante simultanée est refusée', async () => {
  await withBudget({ capUsd: 0.01 }, async (install, ledgerPath) => {
    fs.writeFileSync(`${ledgerPath}.lock`, String(process.ppid)); // processus parent : bien vivant
    assert.throws(() => install(), /en cours/);
  });
});
