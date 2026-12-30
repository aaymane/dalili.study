'use client';

import { useSyncExternalStore } from 'react';
import { track, trackAssistantQuestion } from '@/lib/analytics';
import type { CountryCode } from '@/lib/content/guides';

/**
 * La conversation vit ici, hors du panneau : l'étudiant ouvre un guide, le chat se ferme, et il la retrouve
 * en revenant (une réponse en cours continue d'arriver). Gardée en mémoire seulement, perdue au rechargement.
 */
export interface SourceRef { slug?: string; title: string; url: string; category: string | null }
/** searching : l'avion part ; writing : la réponse s'écrit ; done : il s'est posé. */
export type TurnState = 'searching' | 'writing' | 'done' | 'fallback' | 'error';
export interface Turn { id: number; question: string; answer: string; state: TurnState; sources: SourceRef[]; flags: string[]; lang: string }

const EMPTY: Turn[] = [];
let turns: Turn[] = EMPTY;
let abort: AbortController | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const publish = (next: Turn[]) => { turns = next; listeners.forEach((l) => l()); };
const patch = (id: number, change: (turn: Turn) => Partial<Turn>) => publish(turns.map((t) => (t.id === id ? { ...t, ...change(t) } : t)));
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const useTurns = () => useSyncExternalStore(subscribe, () => turns, () => EMPTY);
export const isBusy = (list: Turn[]) => { const s = list[list.length - 1]?.state; return s === 'searching' || s === 'writing'; };

const HISTORY_EXCHANGES = 3;
const FAILED = 'La réponse n’est pas arrivée. Vérifie ta connexion, puis réessaie.';

export function stopAnswer() { abort?.abort(); }
export function newChat() { stopAnswer(); publish(EMPTY); }

/** `alone` : question complète proposée par le chat, envoyée sans la conversation (plus rapide, moins chère). */
export async function askAssistant(text: string, country: CountryCode | null, alone = false) {
  const question = text.trim();
  if (!question || isBusy(turns)) return;
  const history = alone ? [] : turns.filter((t) => t.answer && t.state !== 'error').slice(-HISTORY_EXCHANGES)
    .flatMap((t) => [{ role: 'user', content: t.question }, { role: 'assistant', content: t.answer }]);
  const followUp = turns.length > 0;
  // Émis à l'envoi, jamais le texte de la question.
  trackAssistantQuestion('site', followUp);

  const id = nextId++;
  const mine = (abort = new AbortController());
  publish([...turns, { id, question, answer: '', state: 'searching', sources: [], flags: [], lang: 'fr' }]);

  const onEvent = (evt: Record<string, unknown>) => {
    if (evt.type === 'meta') patch(id, () => ({ lang: String(evt.lang ?? 'fr'), state: 'writing' }));
    else if (evt.type === 'text') patch(id, (t) => ({ state: 'writing', answer: t.answer + String(evt.delta ?? '') }));
    else if (evt.type === 'sources') patch(id, () => ({ sources: (evt.sources as SourceRef[]) ?? [] }));
    else if (evt.type === 'flags') patch(id, () => ({ flags: (evt.flags as string[]) ?? [] }));
    else if (evt.type === 'fallback') {
      track('assistant_fallback', { channel: 'site', follow_up: followUp });
      patch(id, () => ({ state: 'fallback', answer: String(evt.message ?? 'Je n’ai pas cette information dans nos guides.'), sources: (evt.suggestions as SourceRef[]) ?? [] }));
    } else if (evt.type === 'error') patch(id, () => ({ state: 'error', answer: String(evt.message ?? FAILED) }));
  };

  try {
    const res = await fetch('/api/assistant', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: mine.signal,
      body: JSON.stringify({ question, history, country, stream: true }),
    });
    if (res.status === 429) return onEvent({ type: 'error', message: 'Tu as posé beaucoup de questions d’un coup. Réessaie dans quelques minutes.' });
    if (!res.ok || !res.body) return onEvent({ type: 'error', message: FAILED });
    const reader = res.body.getReader(), decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = done ? '' : (lines.pop() ?? '');
      for (const line of lines) if (line.trim()) onEvent(JSON.parse(line));
      if (done) break;
    }
    patch(id, (t) => (t.state === 'searching' || t.state === 'writing' ? (t.answer ? { state: 'done' } : { state: 'error', answer: FAILED }) : {}));
  } catch {
    // Arrêtée par l'étudiant : on garde ce qui est déjà écrit.
    if (mine.signal.aborted) return turns.find((t) => t.id === id)?.answer ? patch(id, () => ({ state: 'done' })) : publish(turns.filter((t) => t.id !== id));
    patch(id, (t) => ({ state: 'error', answer: t.answer ? `${t.answer}\n\n${FAILED}` : FAILED }));
  }
}

/** Relance la dernière question restée sans réponse. */
export function retryLast(country: CountryCode | null) {
  const last = turns[turns.length - 1];
  if (last?.state !== 'error') return;
  publish(turns.slice(0, -1));
  void askAssistant(last.question, country);
}
