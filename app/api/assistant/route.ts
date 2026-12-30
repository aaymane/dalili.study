// Public RAG assistant endpoint for the site. No auth — rate-limited by IP.
// The brain itself (retrieval, relevance gate, generation, citation check)
// lives in lib/assistant/answer.ts and is shared with the app's
// /api/v1/assistant. Runs on Node.js (Supabase admin client).

import { AsyncLocalStorage } from 'node:async_hooks';
import { unstable_cache } from 'next/cache';
import { checkRateLimit, getClientIp } from '@/lib/assistant/rate-limit';
import { sanitizeHistory, type HistoryMessage } from '@/lib/assistant/conversation';
import { answerQuestion, MAX_QUESTION_LENGTH, warmUp } from '@/lib/assistant/answer';
import { isCountryCode } from '@/lib/assistant/retrieval-hints';
import { isSuggested } from '@/lib/assistant/starters';
import type { CountryCode } from '@/lib/content/guides';

export const runtime = 'nodejs';

const VERSION = process.env.VERCEL_GIT_COMMIT_SHA ?? 'local';
/**
 * The questions the panel itself suggests are the same for everyone: their answer is kept for six hours, so it
 * comes at once and costs nothing. The first student still sees it written live; it is stored when it ends.
 * A miss throws, and a throw is never cached.
 */
const written = new Map<string, string>();
const suggestedAnswer = unstable_cache(
  async (question: string, country: CountryCode | null) => {
    const events = written.get(`${country}|${question}`);
    if (!events) throw new Error('Not written yet');
    return events;
  },
  ['assistant-suggested', VERSION],
  { revalidate: 6 * 3600 }
);

function keepWhenComplete(answer: Response, question: string, country: CountryCode | null): Response {
  if (!answer.body) return answer;
  const inRequest = AsyncLocalStorage.snapshot();
  const decoder = new TextDecoder();
  let events = '';
  const copy = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      events += decoder.decode(chunk, { stream: true });
      controller.enqueue(chunk);
    },
    async flush() {
      // Only complete, sourced answers.
      if (!/"type":"sources","sources":\[\{/.test(events) || /"type":"(error|fallback)"/.test(events)) return;
      const key = `${country}|${question}`;
      written.set(key, events);
      await inRequest(() => suggestedAnswer(question, country)).catch(() => null);
      written.delete(key);
    },
  });
  return new Response(answer.body.pipeThrough(copy), { status: answer.status, headers: answer.headers });
}

/** Sent by the panel when it opens (see warmUp). */
export const dynamic = 'force-dynamic';
export async function GET(): Promise<Response> {
  await warmUp().catch(() => {});
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  const { allowed } = await checkRateLimit(ip);
  if (!allowed) {
    return new Response(JSON.stringify({ error: 'Trop de questions envoyées. Réessaie dans quelques minutes.' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let question: string;
  let history: HistoryMessage[];
  let stream = false;
  let country: CountryCode | null = null;
  try {
    const body = await request.json();
    question = String(body?.question ?? '').trim();
    history = sanitizeHistory(body?.history);
    stream = body?.stream === true;
    if (isCountryCode(body?.country)) country = body.country;
  } catch {
    return new Response(JSON.stringify({ error: 'Requête invalide.' }), { status: 400 });
  }

  if (!question || question.length > MAX_QUESTION_LENGTH) {
    return new Response(JSON.stringify({ error: 'Question vide ou trop longue.' }), { status: 400 });
  }

  const suggested = stream && history.length === 0 && isSuggested(question, country);
  if (suggested) {
    const events = await suggestedAnswer(question, country).catch(() => null);
    if (events) return new Response(events, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' } });
  }

  // Opt-in: the site panel appends text events; older clients still get a single one.
  const answer = await answerQuestion({ question, history, channel: 'site', stream, country });
  return suggested ? keepWhenComplete(answer, question, country) : answer;
}
