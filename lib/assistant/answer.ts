// The ONE assistant brain, shared by the site (/api/assistant) and the app
// (/api/v1/assistant). Routes only differ by authentication, rate limiting
// and the optional retrieval context — everything that decides WHAT the
// student reads lives here.
//
// The two load-bearing guardrails from the original route are unchanged and
// must not be relaxed without flagging it (per the approved architecture):
//   1. The relevance gate — Claude is never called to GENERATE an answer when
//      retrieval didn't find anything close enough. The condense/translate
//      calls that run before it are retrieval-only and never shown to a user.
//   2. extractAndValidateSources() — any source Claude claims to have used is
//      checked against the chunks we actually sent it before it is shown.
//
// Event stream (NDJSON, one JSON object per line):
//   meta     { queryId, lang }                    — always first
//   text     { delta }                            — one event (site) or many (app, real streaming)
//   sources  { sources: [{title,url,category,slug}] }
//   actions  { actions: [{type:'step',stepId,title}] }  — from cited guides (the site panel ignores it)
//   flags    { flags: ['legal'|'stress'|'complex'|'distress'] }
//   fallback { message, suggestions, queryId }    — refusal, no generation; also sent when Claude
//                                                    cannot be reached before any text (see below)
//   error    { message }                          — generation failed after text was already shown
// Greetings and thanks (lib/assistant/small-talk.ts) get meta + one text event,
// no sources: a fixed reply, logged with model = 'small-talk'.
// Claude unreachable (no credit, outage, overload) before any visible text: the guides found above
// the relevance gate are offered with a fixed message, logged with model = 'unavailable'.

import crypto from 'crypto';
import Anthropic from '@anthropic-ai/sdk';
import { supabaseAdmin } from '@/lib/supabase-admin';
import type { CountryCode } from '@/lib/content/guides';
import { embedQueries } from '@/lib/assistant/voyage';
import { buildSystemPrompt, extractAndValidateSources, type RetrievedChunk } from '@/lib/assistant/system-prompt';
import { detectLanguage, translateToFrench, type DetectedLanguage } from '@/lib/assistant/language';
import { asksSeveralThings, looksInformal, condenseQuestion, understandQuestion, isSelfContainedDefinition, type HistoryMessage } from '@/lib/assistant/conversation';
import { CHAT_COUNTRIES } from '@/lib/assistant/starters';
import { redactPersonalData } from '@/lib/assistant/redact';
import { expandForRetrieval, expandForStep, namesAnotherCountry, rankForCountry, rankForPlaces, rankForStep, stepFromQuestion, stepGuides } from '@/lib/assistant/retrieval-hints';
import { classifyFallback, fallbackReply, truncationNotice, unavailableReply } from '@/lib/assistant/clarify';
import { detectDistress, parseModelFlags, type AssistantFlag } from '@/lib/assistant/flags';
import { ZERO_USAGE, addUsage, usageOf, type Usage } from '@/lib/assistant/cost';
import { actionsFromSources } from '@/lib/assistant/actions';
import { detectSmallTalk, SMALL_TALK_MODEL } from '@/lib/assistant/small-talk';
import { logError } from '@/lib/log';

// Conservative on purpose — start by refusing borderline questions rather
// than risking a stretched answer. Tune upward only after reviewing real
// queries in assistant_queries (top_similarity column).
//
// Garde-fou structurel (cf. lib/assistant/system-prompt.ts).
// Revue des requêtes réelles du 01/12/2026 (docs/seo/SEO-CHANGELOG.md, sprint 4) : sur 63 replis,
// 34 avaient une similarité entre 0.50 et 0.59, dont environ la moitié avec l'extrait exact
// (ex. « Quel est le montant du compte bloqué en 2026 ? » → 0.567 sur la FAQ correspondante).
// 0.6 → 0.55 le 01/12/2026, validé par le fondateur après le benchmark PRD-001c (65 questions,
// recherche + génération) : 49 bonnes réponses au lieu de 47, 0 refus injustifié au lieu de 3,
// repli 7,7 % au lieu de 12,3 %, aucune invention (hors périmètre : le modèle dit qu'il ne sait pas).
// ASSISTANT_RELEVANCE_THRESHOLD (Vercel, redéploiement nécessaire) remplace cette valeur, borné à
// [0.5, 0.75] pour ne jamais désactiver le garde-fou. Vaut pour le site et pour l'app (/api/v1).
const DEFAULT_RELEVANCE_THRESHOLD = 0.55;
function relevanceThreshold(raw: string | undefined): number {
  const v = raw ? Number(raw) : NaN;
  return Number.isFinite(v) && v >= 0.5 && v <= 0.75 ? v : DEFAULT_RELEVANCE_THRESHOLD;
}
export const RELEVANCE_THRESHOLD = relevanceThreshold(process.env.ASSISTANT_RELEVANCE_THRESHOLD);
// Under this similarity, the message is rewritten before a second search (about 0.0001 $). A badly typed one is
// rewritten while the first search runs, so it can be stricter; a clean one would wait almost a second for it.
const UNDERSTAND_BELOW = 0.65;
const UNDERSTAND_INFORMAL_BELOW = 0.75;
const MATCH_COUNT = 8;
/** Several questions in one message: enough excerpts for each of them. */
const MATCH_COUNT_SEVERAL = 10;
// Wider net: other countries' guides are dropped, local guides are moved back, step guides are moved up.
const MATCH_CANDIDATES = 16;
export const MAX_QUESTION_LENGTH = 300;
// 800 until 07/12/2026: 3 of 88 real answers and 2 of 9 replayed answers hit it, were cut mid-sentence
// and lost their SOURCES_USED line (median answer: 316 tokens). 1 000 keeps the cost of a long answer
// under a tenth of a cent more; truncationNotice below handles the rare answer that still overruns.
const MAX_ANSWER_TOKENS = 1000;

// Configurable without touching code if quality needs a quick swap.
// On Vercel, changing it still requires a redeploy (env vars aren't hot-reloaded).
// Haiku 4.5 → Haiku 5.5 (30/12/2026): newer model, ten times cheaper per token.
const MODEL = process.env.ASSISTANT_MODEL || 'claude-haiku-5-5';
// No thinking on Haiku 5.5: the answer starts at once and costs half as much, with the same facts (measured on
// 30/12/2026: 2.3-3.3 s instead of 4-10 s). Other newer models always think: low effort, with room for the text.
const MODEL_PARAMS = MODEL.startsWith('claude-haiku-4-5')
  ? { max_tokens: MAX_ANSWER_TOKENS }
  : MODEL.startsWith('claude-haiku-5-5')
    ? { max_tokens: MAX_ANSWER_TOKENS + 400, thinking: { type: 'disabled' as const } }
    : { max_tokens: MAX_ANSWER_TOKENS * 2, output_config: { effort: 'low' as const } };
// assistant_queries.model when Claude could not be reached: `where model = 'unavailable'` measures an outage.
const UNAVAILABLE_MODEL = 'unavailable';
const GENERATION_ERROR = 'Erreur pendant la génération de la réponse.';

export type Channel = 'site' | 'app';

export interface AnswerInput {
  question: string;
  history: HistoryMessage[];
  channel: Channel;
  /** App only: retrieval context. Never injected into the prompt as a fact. */
  country?: CountryCode | null;
  stepId?: string | null;
  /** true = text deltas are sent as they arrive (app). false = one text event (site UI). */
  stream: boolean;
  /** Called once with the total Anthropic usage of this question (helpers included). */
  onUsage?: (usage: Usage) => Promise<void>;
}

interface MatchedChunk extends RetrievedChunk {
  id: string;
  slug: string;
  similarity: number;
}

const NDJSON_HEADERS = { 'Content-Type': 'application/x-ndjson; charset=utf-8' };
const line = (obj: unknown) => JSON.stringify(obj) + '\n';

/**
 * Merges ranked result sets by taking turns (1st of each, then 2nd of each…), one entry per chunk with
 * its best similarity. A follow-up is searched twice, rewritten and raw. Merging by similarity alone let
 * the raw message win: "et en Tunisie ?" scores 0.75+ on generic Tunisia passages, above every passage
 * holding the fee asked about (0.74), so the assistant refused (21/12/2026). The first of each set always
 * stays, so the relevance gate still sees the best similarity of both.
 */
function interleaveMatches<T extends { id: string; similarity: number }>(resultSets: T[][]): T[] {
  const best = new Map<string, T>();
  const longest = Math.max(0, ...resultSets.map(set => set.length));
  for (let rank = 0; rank < longest; rank++) {
    for (const set of resultSets) {
      const chunk = set[rank];
      if (!chunk) continue;
      const existing = best.get(chunk.id);
      if (!existing || chunk.similarity > existing.similarity) best.set(chunk.id, chunk); // a Map keeps the first position
    }
  }
  return Array.from(best.values());
}

const sourceRef = (c: MatchedChunk) => ({ title: c.title, url: c.url, category: c.category, slug: c.slug });

/** One entry per guide, best first (several chunks often come from the same guide). */
function nearestGuides(chunks: MatchedChunk[], max = 3) {
  const seen = new Set<string>();
  return chunks.filter(c => !seen.has(c.slug) && seen.add(c.slug)).slice(0, max).map(sourceRef);
}

/**
 * Event sent when generation fails. Before any visible text, the guides found above the relevance
 * gate are still the right ones: offer them (fallback event, already rendered by the site and the
 * app, contract unchanged) instead of a dead end. Once text is on screen, an error is all that is left.
 * 07/12-10/12/2026: with the Anthropic credit used up, every real question got the error.
 */
function generationFailure(textSent: boolean, chunks: MatchedChunk[], lang: DetectedLanguage, queryId: string) {
  return textSent
    ? { type: 'error', message: GENERATION_ERROR }
    : { type: 'fallback', message: unavailableReply(lang), suggestions: nearestGuides(chunks), queryId };
}

// Columns added by the 20261020000200_assistant_app migration. If the site is
// deployed before the migration is applied, the insert is retried without
// them so the content-gap log never silently stops.
const LEGACY_COLUMNS = ['id', 'question', 'retrieval_query', 'retrieved_chunk_ids', 'top_similarity', 'fallback_triggered'];

async function logQuery(row: Record<string, unknown>) {
  const { error } = await supabaseAdmin.from('assistant_queries').insert(row);
  if (!error) return;
  if (error.code === 'PGRST204' || error.code === '42703') {
    const legacy = Object.fromEntries(Object.entries(row).filter(([k]) => LEGACY_COLUMNS.includes(k)));
    const retry = await supabaseAdmin.from('assistant_queries').insert(legacy);
    if (!retry.error) return;
    logError('assistant_queries insert failed', retry.error);
    return;
  }
  logError('assistant_queries insert failed', error);
}

/**
 * Holds back the trailing FLAGS / SOURCES_USED lines while streaming, so the
 * student never sees them flash on screen. Everything before them is released
 * as soon as it can no longer be the start of a marker.
 */
function createTailHolder() {
  const markers = ['\nFLAGS:', '\nSOURCES_USED:'];
  let buffer = '\n'; // virtual leading newline: a marker on the very first line is caught too
  let released = 1;
  let stopped = false;
  return (delta: string): string => {
    if (stopped) return '';
    buffer += delta;
    const hit = markers.map(m => buffer.indexOf(m, released - 1)).filter(i => i >= 0);
    if (hit.length > 0) {
      stopped = true;
      const out = buffer.slice(released, Math.min(...hit));
      released = buffer.length;
      return out;
    }
    let keep = 0;
    for (const m of markers) {
      for (let k = Math.min(m.length - 1, buffer.length); k > keep; k--) {
        if (buffer.endsWith(m.slice(0, k))) {
          keep = k;
          break;
        }
      }
    }
    const end = buffer.length - keep;
    const out = buffer.slice(released, Math.max(released, end));
    released = Math.max(released, end);
    return out;
  };
}

export async function answerQuestion(input: AnswerInput): Promise<Response> {
  const { question, history, channel, stepId } = input;
  // "Et en Tunisie ?" asked by a student leaving from Morocco: the country in the question wins.
  const country = namesAnotherCountry(question, input.country) ? null : input.country;
  const queryId = crypto.randomUUID();
  const lang = detectLanguage(question);

  // ── Small talk: greeting, thanks, "j'ai une question", "d'où viennent tes infos ?", frustration —
  //    fixed reply, no retrieval, no Claude ──
  const smallTalk = detectSmallTalk(question, lang);
  if (smallTalk) {
    await logQuery({
      id: queryId,
      question: redactPersonalData(question),
      // Intention de la réponse fixe (greeting, thanks, provenance, frustration), pour la suivre sans migration.
      retrieval_query: `${SMALL_TALK_MODEL}:${smallTalk.intent}`,
      retrieved_chunk_ids: [],
      top_similarity: null,
      fallback_triggered: false,
      channel,
      lang: smallTalk.lang,
      country: country ?? null,
      step_id: stepId ?? null,
      model: SMALL_TALK_MODEL,
      input_tokens: 0,
      output_tokens: 0,
      cost_usd: 0,
    });
    const body = line({ type: 'meta', queryId, lang: smallTalk.lang }) + line({ type: 'text', delta: smallTalk.reply });
    return new Response(body, { headers: NDJSON_HEADERS });
  }

  let usage: Usage = ZERO_USAGE;
  const track = (model: string, u: Anthropic.Usage) => (usage = addUsage(usage, usageOf(model, u)));

  // ── Retrieval ──────────────────────────────────────────────────────────
  // Corpus is French-only: follow-ups are condensed into a standalone French
  // query, other non-French questions are translated (retrieval only).
  // App button "Explique-moi : <step>": the step's own description carries the search (audit P9).
  const step = stepFromQuestion(question);
  const stepQuery = step ? expandForStep(question, step) : null;
  let retrievalQuery = stepQuery ?? question;
  // "C'est quoi le compte bloqué ?" stands on its own: condensing it with the previous topic (a
  // scholarship) sent retrieval to the wrong guide (audit P7). Only definitions of lexicon terms.
  if (history.length > 0 && !stepQuery && !isSelfContainedDefinition(question)) {
    try {
      retrievalQuery = await condenseQuestion(history, question, track);
    } catch (err) {
      logError('Question condensing failed, falling back to single-turn retrieval', err);
    }
  }
  if (retrievalQuery === question && lang !== 'fr') {
    try {
      retrievalQuery = await translateToFrench(question, lang, track);
    } catch (err) {
      logError('Question translation failed, embedding original text', err);
    }
  }
  const searchQuery = expandForRetrieval(retrievalQuery);

  const embedTexts = history.length > 0 && retrievalQuery !== question ? [searchQuery, expandForRetrieval(question)] : [searchQuery];
  const search = async (texts: string[]) =>
    Promise.all(
      (await embedQueries(texts)).map(query_embedding => supabaseAdmin.rpc('match_content_chunks', { query_embedding, match_count: MATCH_CANDIDATES }))
    );
  const untouched = retrievalQuery === question && !stepQuery && !isSelfContainedDefinition(question) && !['vague', 'scope'].includes(classifyFallback(question));
  const understand = () =>
    understandQuestion(question, track).catch(err => {
      logError('Question understanding failed, keeping the first search', err);
      return [] as string[];
    });
  const several = asksSeveralThings(question);
  const early = untouched && (several || looksInformal(question)) ? understand() : null;
  let results = await search(embedTexts);
  let understood: string[] = [];
  // Several questions in one message, or a weak match: typos, SMS spelling, darija in Latin letters… Understand the message, then search again.
  // Never lowers the gate below: the rewritten question must still find a close enough guide.
  const best = Math.max(0, ...results.flatMap(r => ((r.data ?? []) as MatchedChunk[]).map(c => c.similarity)));
  if (untouched && (several || best < (early ? UNDERSTAND_INFORMAL_BELOW : UNDERSTAND_BELOW))) {
    try {
      understood = await (early ?? understand());
      if (understood.length > 0) results = [...(await search(understood.map(expandForRetrieval))), ...results];
    } catch (err) {
      logError('Second search failed, keeping the first one', err);
    }
  }
  const matchError = results.find(r => r.error)?.error;
  if (matchError) {
    logError('match_content_chunks failed', matchError);
    return new Response(JSON.stringify({ error: 'Erreur serveur, réessaie dans un instant.' }), { status: 500 });
  }

  const asked = [question, retrievalQuery, ...understood].join(' ');
  const ranked = interleaveMatches(
    results.map(r => rankForPlaces(rankForCountry((r.data ?? []) as MatchedChunk[], country), asked, country))
  );
  const chunks = (step ? rankForStep(ranked, stepGuides(step, country)) : ranked).slice(0, understood.length > 1 ? MATCH_COUNT_SEVERAL : MATCH_COUNT);
  // Best similarity found, not the first chunk's: the ranking may put another guide first.
  const topSimilarity = ranked.reduce((max, c) => Math.max(max, c.similarity), 0);
  const distress = detectDistress(question);

  const baseLog = {
    id: queryId,
    question: redactPersonalData(question),
    retrieval_query: redactPersonalData(understood.join(' ') || searchQuery),
    retrieved_chunk_ids: chunks.map(c => c.id),
    top_similarity: topSimilarity,
    channel,
    lang,
    country: country ?? null,
    step_id: stepId ?? null,
  };

  // ── Guardrail #1: relevance gate — Claude is never called below this line ──
  if (chunks.length === 0 || topSimilarity < RELEVANCE_THRESHOLD) {
    // Refusal text depends on the message's shape (vague, profile, out of scope…): still no Claude call.
    const suggestions = nearestGuides(chunks);
    const refusalText = fallbackReply(classifyFallback(question), lang, { country, hasSuggestion: suggestions.length > 0 });
    await logQuery({
      ...baseLog,
      fallback_triggered: true,
      input_tokens: usage.inputTokens,
      output_tokens: usage.outputTokens,
      cost_usd: usage.costUsd,
    });
    await input.onUsage?.(usage).catch(err => logError('Usage tracking failed', err));
    const body =
      line({ type: 'meta', queryId, lang }) +
      (distress ? line({ type: 'flags', flags: ['distress'] }) : '') +
      line({ type: 'fallback', message: refusalText, suggestions, queryId });
    return new Response(body, { headers: NDJSON_HEADERS });
  }

  // ── Generation ─────────────────────────────────────────────────────────
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env
  const systemPrompt = buildSystemPrompt(chunks, CHAT_COUNTRIES.find(c => c.code === country)?.label);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let textSent = false;
      const send = (obj: { type: string; [key: string]: unknown }) => {
        if (obj.type === 'text') textSent = true;
        controller.enqueue(encoder.encode(line(obj)));
      };
      send({ type: 'meta', queryId, lang });
      // Follow-up ("et en Tunisie ?"): the standalone version keeps the model on this question only. Without it, it
      // went back to its previous answer and doubted a correct figure absent from the new excerpts.
      const fullQuestion = history.length > 0 && !stepQuery && lang === 'fr' && retrievalQuery !== question
        ? `${question}\n\n(Ma question complète, la seule à traiter : ${retrievalQuery})`
        : question;
      let fullText = '';
      try {
        const hold = createTailHolder();
        const anthropicStream = client.messages.stream({
          model: MODEL,
          ...MODEL_PARAMS,
          system: systemPrompt,
          messages: [...history, { role: 'user', content: fullQuestion }],
        });
        anthropicStream.on('text', delta => {
          fullText += delta;
          if (input.stream) {
            const visible = hold(delta);
            if (visible) send({ type: 'text', delta: visible });
          }
        });
        const final = await anthropicStream.finalMessage();
        usage = addUsage(usage, usageOf(MODEL, final.usage));
        // Declined by the model's safety layer: propose the guides instead of an empty answer.
        if (final.stop_reason === 'refusal' && !fullText.trim()) throw new Error('Model declined the request');

        const { answer, sources } = extractAndValidateSources(fullText, chunks);
        const flags: AssistantFlag[] = parseModelFlags(fullText);
        if (distress) flags.push('distress');

        // Cut by the length limit: the model never wrote its SOURCES_USED line. Close the text
        // honestly and point to the guides it was answering from (all above the relevance gate).
        const truncated = final.stop_reason === 'max_tokens';
        const notice = truncated ? truncationNotice(lang) : '';
        if (!input.stream) send({ type: 'text', delta: answer + notice });
        else if (notice) send({ type: 'text', delta: notice });
        // Same when the model forgot that line (an explicit empty list, i.e. a refusal, stays empty).
        const unsourced = truncated || !/SOURCES_USED:/.test(fullText);
        const cited = unsourced && sources.length === 0 ? nearestGuides(chunks, 2) : nearestGuides(sources as MatchedChunk[], sources.length);
        send({ type: 'sources', sources: cited });
        // Deterministic actions: the cited guides → the journey steps that point to them.
        // Sent on both channels (the app in demo mode uses the public route); the site panel ignores it.
        const actions = actionsFromSources(cited.map(s => s.slug), country);
        if (actions.length > 0) send({ type: 'actions', actions });
        if (flags.length > 0) send({ type: 'flags', flags });

        await logQuery({
          ...baseLog,
          fallback_triggered: false,
          model: MODEL,
          input_tokens: usage.inputTokens,
          output_tokens: usage.outputTokens,
          cost_usd: usage.costUsd,
        });
      } catch (err) {
        logError('Assistant generation failed', err);
        const failure = generationFailure(textSent, chunks, lang, queryId);
        send(failure);
        if (failure.type === 'fallback') {
          // Not a refusal (the guides exist): fallback_triggered stays false, out of the content-gap list.
          await logQuery({
            ...baseLog,
            fallback_triggered: false,
            model: UNAVAILABLE_MODEL,
            input_tokens: usage.inputTokens,
            output_tokens: usage.outputTokens,
            cost_usd: usage.costUsd,
          });
        }
      } finally {
        await input.onUsage?.(usage).catch(err => logError('Usage tracking failed', err));
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: NDJSON_HEADERS });
}

let warmedAt = 0;
/**
 * Called when the panel opens, while the student types: starts the function, its database connection and the
 * search index, so the first question doesn't pay for them (up to 2 s). No paid API; once a minute per instance.
 */
export async function warmUp(): Promise<void> {
  if (Date.now() - warmedAt < 60_000) return;
  warmedAt = Date.now();
  const query_embedding = Array.from({ length: 1024 }, (_, i) => (i === 0 ? 1 : 0));
  await supabaseAdmin.rpc('match_content_chunks', { query_embedding, match_count: 1 });
}

export const __test = { createTailHolder, generationFailure, interleaveMatches };
