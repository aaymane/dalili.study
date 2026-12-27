// Garde-fou de dépense pour les tests qui appellent l'API Anthropic (benchmark, test de bout en bout).
//
// Le 07/12/2026, un benchmark a vidé le crédit que partage l'assistant de production, en panne jusqu'à la
// recharge. Depuis, tout appel de test passe par ce compteur :
//   - il intercepte fetch, donc aussi les appels faits par lib/assistant/* (traduction, reformulation) ;
//   - AVANT chaque appel, il réserve le coût maximal possible (entrée estimée large + max_tokens) et refuse
//     l'appel si le plafond pouvait être dépassé ;
//   - APRÈS l'appel, il enregistre le coût réel (usage renvoyé par l'API) dans un registre conservé entre les
//     exécutions : le plafond porte sur le CUMUL des tests, pas sur une exécution.
//
// Plafond : TEST_BUDGET_USD, 0,90 $ par défaut (limite du fondateur au 21/12/2026 : 1 € au total).
// Registre : .seo-private/benchmarks/budget-api.json (ignoré par Git).

import fs from 'fs';
import path from 'path';

export const DEFAULT_CAP_USD = 0.9;

// $ par million de jetons (entrée, sortie), tarifs publics au 21/12/2026. Un modèle absent est refusé.
export const PRICES = {
  'claude-haiku-4-5': [1, 5],
  'claude-haiku-5-5': [0.1, 0.5], // invites de 100 000 jetons au plus
  'claude-sonnet-5-5': [2, 10],
  'claude-opus-5-5': [4, 20],
};

export class BudgetError extends Error {}

/** Une seule exécution payante à la fois : deux processus fausseraient le cumul. */
function lock(lockPath) {
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  if (fs.existsSync(lockPath)) {
    const pid = Number(fs.readFileSync(lockPath, 'utf8'));
    let alive = pid !== process.pid;
    try { process.kill(pid, 0); } catch { alive = false; }
    if (alive) throw new BudgetError(`Un autre test payant est en cours (processus ${pid}). Attends sa fin.`);
    fs.rmSync(lockPath);
  }
  fs.writeFileSync(lockPath, String(process.pid), { flag: 'wx' });
  process.once('exit', () => fs.rmSync(lockPath, { force: true }));
}

const priceOf = model => PRICES[model] ?? PRICES[Object.keys(PRICES).find(m => String(model).startsWith(m))] ?? null;

/** Coût réel d'un appel, écritures (×1,25) et lectures (×0,1) de cache comprises. */
export function actualCost(model, usage) {
  const price = priceOf(model);
  if (!price || !usage) return null;
  const input = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) * 1.25 + (usage.cache_read_input_tokens ?? 0) * 0.1;
  return (input * price[0] + (usage.output_tokens ?? 0) * price[1]) / 1e6;
}

/** Majorant du coût : 1 jeton pour 2 caractères, tout en écriture de cache, sortie jusqu'à max_tokens. */
export function worstCaseCost(body) {
  const price = priceOf(body.model);
  if (!price) throw new BudgetError(`Modèle sans tarif connu : ${body.model}. Ajoute-le à PRICES (scripts/lib/api-budget.mjs).`);
  const chars = JSON.stringify([body.system ?? '', body.messages ?? [], body.output_config ?? '']).length;
  return ((chars / 2) * 1.25 * price[0] + body.max_tokens * price[1]) / 1e6;
}

/** Usage final d'une réponse en flux (SSE) : message_start donne l'entrée, message_delta la sortie cumulée. */
export function usageFromStream(text) {
  let model = null;
  let usage = null;
  for (const l of text.split('\n')) {
    if (!l.startsWith('data:')) continue;
    let event;
    try { event = JSON.parse(l.slice(5)); } catch { continue; }
    if (event.type === 'message_start') { model = event.message.model; usage = { ...event.message.usage }; }
    if (event.type === 'message_delta' && usage) for (const [k, v] of Object.entries(event.usage ?? {})) if (v !== null) usage[k] = v;
  }
  return { model, usage };
}

/**
 * Installe le compteur sur globalThis.fetch. À appeler avant de créer un client Anthropic.
 * `await settle()` avant de lire le total ou de quitter : le coût d'un flux est connu à sa fin.
 */
export function installBudget({ ledgerPath, capUsd = Number(process.env.TEST_BUDGET_USD) || DEFAULT_CAP_USD, label = 'test', fetchImpl = globalThis.fetch } = {}) {
  lock(`${ledgerPath}.lock`);
  const ledger = fs.existsSync(ledgerPath) ? JSON.parse(fs.readFileSync(ledgerPath, 'utf8')) : { spentUsd: 0, runs: [] };
  const run = { label, startedAt: new Date().toISOString(), calls: 0, spentUsd: 0 };
  ledger.runs.push(run);
  let reserved = 0;
  let blocked = 0;
  const pending = new Set();

  const save = () => {
    fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
    fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2));
  };
  const record = cost => {
    ledger.spentUsd = Number((ledger.spentUsd + cost).toFixed(6));
    run.spentUsd = Number((run.spentUsd + cost).toFixed(6));
    run.calls += 1;
    save();
  };

  globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
    if (!/(^|\.)anthropic\.com$/.test(url.hostname) || url.pathname !== '/v1/messages') return fetchImpl(input, init);

    const body = JSON.parse(init.body);
    const worst = worstCaseCost(body);
    if (ledger.spentUsd + reserved + worst > capUsd) {
      blocked += 1;
      throw new BudgetError(`Plafond de ${capUsd} $ : déjà ${ledger.spentUsd.toFixed(4)} $, cet appel pourrait coûter ${worst.toFixed(4)} $.`);
    }
    reserved += worst;
    let res;
    try {
      res = await fetchImpl(input, init);
    } catch (err) {
      reserved -= worst;
      throw err;
    }
    if (!res.ok) {
      reserved -= worst; // une requête refusée par l'API n'est pas facturée
      return res;
    }
    const copy = res.clone();
    const done = copy
      .text()
      .then(text => {
        const { model, usage } = body.stream ? usageFromStream(text) : JSON.parse(text);
        record(actualCost(model ?? body.model, usage) ?? worst); // coût inconnu : on compte le maximum
      })
      .catch(() => record(worst))
      .finally(() => { reserved -= worst; pending.delete(done); });
    pending.add(done);
    return res;
  };

  return {
    capUsd,
    settle: () => Promise.all(pending),
    spent: () => ledger.spentUsd,
    runSpent: () => run.spentUsd,
    blocked: () => blocked,
    summary: () => `Budget des tests : ${run.spentUsd.toFixed(4)} $ pour cette exécution, ${ledger.spentUsd.toFixed(4)} $ au total sur ${capUsd} $${blocked ? ` ; ${blocked} appel(s) bloqué(s)` : ''}.`,
  };
}
