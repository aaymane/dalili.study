'use client';

import './assistant/assistant.css';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import Image from 'next/image';
import { ArrowUp, Maximize2, Minimize2, Square, SquarePen, X } from 'lucide-react';
import Answer from './assistant/Answer';
import Flag from './Flag';
import LogoMark from './LogoMark';
import { track } from '@/lib/analytics';
import { askAssistant, isBusy, newChat, retryLast, stopAnswer, useTurns, type TurnState } from '@/lib/assistant-chat';
import { CHAT_COUNTRIES, followUps, startersFor } from '@/lib/assistant/starters';
import { CRAFT } from '@/lib/craft';
import { saveTrip, useTrip } from '@/lib/trip';

// Mobile layout (full-height sheet, keyboard-aware) below this width; must match assistant.css.
const MOBILE_QUERY = '(max-width: 639px), (max-height: 500px)';

const STATUS: Record<TurnState, string> = {
  searching: 'Je cherche dans nos guides…',
  writing: 'J’écris ta réponse…',
  done: 'Réponse tirée de nos guides',
  fallback: 'Pas encore dans nos guides',
  error: 'Réponse interrompue',
};

interface AssistantPanelProps {
  /** Question proposée à l'ouverture, modifiable avant l'envoi. */
  draft?: string;
  /** The panel is folding back into the floating button; `onClosed` fires when it is done. */
  closing: boolean;
  onClose: () => void;
  onClosed: () => void;
  /** The floating button: the panel opens out of it and closes back into it. */
  originRef: RefObject<HTMLElement>;
}

export default function AssistantPanel({ draft = '', closing, onClose, onClosed, originRef }: AssistantPanelProps) {
  const turns = useTurns();
  const busy = isBusy(turns);
  const last = turns[turns.length - 1];
  const trip = useTrip();
  const country = CHAT_COUNTRIES.find((c) => c.key === trip.country);
  const [input, setInput] = useState(draft);
  const [wide, setWide] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // A new question goes to the top of the page, and its answer is written below: nothing moves while reading.
  const lastId = last?.id;
  const shown = useRef(lastId);
  useEffect(() => {
    const scroller = scrollRef.current;
    const turn = scroller?.querySelector<HTMLElement>('.chat-turn:last-of-type');
    if (!scroller || !turn) return;
    const calm = shown.current === lastId || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    shown.current = lastId;
    scroller.scrollTo({ top: turn.offsetTop - 8, behavior: calm ? 'auto' : 'smooth' });
  }, [lastId]);

  // The field grows with the question, up to five lines (CSS max-height).
  useLayoutEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${field.scrollHeight}px`;
  }, [input]);

  // The panel is mounted only when the widget opens (dynamic import in AssistantWidget).
  useEffect(() => {
    track('assistant_open', { channel: 'site' });
  }, []);

  // Keyboard fix: the panel follows the *visual* viewport. On iOS and recent Android, the virtual keyboard
  // shrinks only the visual viewport (and may scroll it), so a panel pinned to the layout viewport ended up
  // with its input hidden under the keyboard. Written as CSS variables, without re-rendering.
  const syncViewport = useCallback(() => {
    const panel = panelRef.current;
    const vv = window.visualViewport;
    if (!panel || !vv || panel.dataset.state === 'closing') return;
    panel.style.setProperty('--vv-top', `${vv.offsetTop}px`);
    panel.style.setProperty('--vv-height', `${vv.height}px`);
    panel.dataset.keyboard = window.innerHeight - vv.height > 120 ? 'open' : 'closed';
  }, []);

  // Where the opening starts: the centre of the floating button, in the panel's own coordinates
  // (the panel is never transformed, only its surface, so this measure is exact).
  const measureOrigin = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const p = panel.getBoundingClientRect();
    const o = originRef.current?.getBoundingClientRect();
    const ox = o ? o.left + o.width / 2 - p.left : p.width - 32;
    const oy = o ? o.top + o.height / 2 - p.top : p.height + 44;
    const far = Math.max(
      Math.hypot(ox, oy),
      Math.hypot(p.width - ox, oy),
      Math.hypot(ox, p.height - oy),
      Math.hypot(p.width - ox, p.height - oy)
    );
    panel.style.setProperty('--ox', `${Math.round(ox)}px`);
    panel.style.setProperty('--oy', `${Math.round(oy)}px`);
    panel.style.setProperty('--r0', `${Math.ceil(far)}px`);
    // Margin so the end of the reveal also uncovers the drop shadow.
    panel.style.setProperty('--r', `${Math.ceil(far) + 80}px`);
  }, [originRef]);

  useLayoutEffect(() => {
    syncViewport();
    measureOrigin();
    const vv = window.visualViewport;
    if (!vv) return;
    let frame = 0;
    const onChange = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncViewport);
    };
    vv.addEventListener('resize', onChange);
    vv.addEventListener('scroll', onChange);
    return () => {
      cancelAnimationFrame(frame);
      vv.removeEventListener('resize', onChange);
      vv.removeEventListener('scroll', onChange);
    };
  }, [syncViewport, measureOrigin]);

  // Mobile: the sheet covers the page, so the page must not scroll (or rubber-band) underneath it.
  useEffect(() => {
    if (!window.matchMedia(MOBILE_QUERY).matches) return;
    const html = document.documentElement;
    const { body } = document;
    const before = { html: html.style.overflow, body: body.style.overflow, y: window.scrollY, path: window.location.pathname };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = before.html;
      body.style.overflow = before.body;
      // Closed by a link: the new page keeps its own position.
      if (window.location.pathname === before.path && Math.abs(window.scrollY - before.y) > 1) window.scrollTo(0, before.y);
    };
  }, []);

  // The server gets ready while the student types.
  useEffect(() => {
    fetch('/api/assistant').catch(() => {});
  }, []);

  // Desktop: ready to type straight away. Not on touch screens, where it would throw the keyboard over the suggestions.
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Closing: the keyboard leaves together with the panel, which folds back into the button it came from
  // (re-measured: the keyboard may have resized the panel). Safety net if `animationend` never fires.
  useLayoutEffect(() => {
    if (!closing) return;
    inputRef.current?.blur();
    measureOrigin();
    const timer = window.setTimeout(onClosed, 450);
    return () => window.clearTimeout(timer);
  }, [closing, measureOrigin, onClosed]);

  const ask = (question: string, alone = false) => {
    if (busy || !question.trim()) return;
    setInput('');
    setChoosing(false);
    void askAssistant(question, country?.code ?? null, alone);
  };

  // A guide opened from the chat is what the student wants to read: the panel folds away, the conversation is kept.
  const onLink = (e: MouseEvent) => {
    const link = (e.target as Element).closest('a');
    if (link?.getAttribute('href')?.startsWith('/') && !e.metaKey && !e.ctrlKey && !e.shiftKey) onClose();
  };

  const state = closing ? 'closing' : 'open';
  const empty = turns.length === 0;
  const settled = last?.state === 'done' || last?.state === 'fallback';
  const next = last?.state === 'done' ? followUps(last.sources.map((s) => s.slug ?? s.url), turns.map((t) => t.question)) : [];

  const countries = (
    <div className="chat-countries" role="group" aria-label="Ton pays de départ">
      {CHAT_COUNTRIES.map((c) => (
        <button
          key={c.code}
          type="button"
          aria-pressed={c === country}
          onClick={() => {
            saveTrip({ country: c === country ? undefined : c.key });
            setChoosing(false);
          }}
        >
          <Flag country={c.key} />
          {c.label}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="assistant-scrim" data-state={state} onClick={onClose} aria-hidden />
      <div ref={panelRef} className="assistant-panel" data-state={state} data-wide={wide || undefined}>
        <section
          role="dialog"
          aria-label="Assistant Dalili"
          className="chat"
          data-flight={empty ? 'ready' : last.state}
          onClick={onLink}
          onAnimationEnd={(e) => {
            if (closing && e.target === e.currentTarget) onClosed();
          }}
        >
          <header className="chat-head">
            <span className="chat-logo"><LogoMark size={26} /></span>
            <div className="chat-name">
              <strong>Dalili IA</strong>
              <span aria-live="polite">{empty ? 'Des réponses tirées de nos guides' : STATUS[last.state]}</span>
            </div>
            {!empty && (
              <button type="button" className="chat-icon" onClick={() => { newChat(); inputRef.current?.focus({ preventScroll: true }); }} aria-label="Nouvelle conversation" title="Nouvelle conversation">
                <SquarePen size={19} aria-hidden />
              </button>
            )}
            <button type="button" className="chat-icon chat-size" onClick={() => setWide(!wide)} aria-label={wide ? 'Réduire la fenêtre' : 'Agrandir la fenêtre'} title={wide ? 'Réduire' : 'Agrandir'}>
              {wide ? <Minimize2 size={18} aria-hidden /> : <Maximize2 size={18} aria-hidden />}
            </button>
            <button type="button" className="chat-icon" onClick={onClose} aria-label="Fermer l’assistant"><X size={21} aria-hidden /></button>
            {/* The flight: it leaves with the question, flies while we search, lands with the answer. */}
            <span className="chat-flight" key={lastId ?? 0} aria-hidden>
              <svg viewBox="0 0 24 24"><path fill="currentColor" d="M22 12c0-.8-.7-1.5-1.5-1.5H15L10 2H8l2.5 8.5H5L3.5 8.5H2L3 12l-1 3.5h1.5L5 13.5h5.5L8 22h2l5-8.5h5.5c.8 0 1.5-.7 1.5-1.5Z" /></svg>
            </span>
          </header>

          <div ref={scrollRef} data-lenis-prevent className="chat-scroll">
            {empty ? (
              <>
                <div className="chat-sky">
                  <span className="chat-earth" aria-hidden />
                  <Image className="chat-craft" src={CRAFT.droite} alt="" width={420} height={212} unoptimized />
                  <h2>Une question sur tes études en France&nbsp;?</h2>
                </div>
                <div className="chat-start">
                  <p>Tu pars d’où&nbsp;?</p>
                  {countries}
                  <p>{country ? `Souvent demandé ${country.since}` : 'Souvent demandé'}</p>
                  <div className="chat-starters">
                    {startersFor(country?.code ?? null).map((q) => (
                      <button key={q} type="button" onClick={() => ask(q, true)}>{q.replace(/ ([?!])/g, '\u00a0$1')}<ArrowUp size={17} aria-hidden /></button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              turns.map((turn) => (
                <article key={turn.id} className="chat-turn">
                  <p className="chat-question" dir="auto">{turn.question}</p>
                  <Answer turn={turn} onRetry={() => retryLast(country?.code ?? null)} />
                  {turn === last && settled && next.length > 0 && (
                    <div className="chat-next">
                      {next.map((q) => <button key={q} type="button" onClick={() => ask(q, true)}>{q.replace(/ ([?!])/g, '\u00a0$1')}</button>)}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>

          <footer className="chat-foot">
            {!empty && choosing && countries}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              {/* Never disabled while an answer loads: disabling a focused field closes the mobile keyboard. */}
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  ask(input);
                }}
                placeholder="Écris comme tu parles…"
                aria-label="Ta question"
                maxLength={300}
                enterKeyHint="send"
                autoComplete="off"
              />
              {busy
                ? <button type="button" onClick={stopAnswer} aria-label="Arrêter la réponse"><Square size={14} fill="currentColor" aria-hidden /></button>
                : <button type="submit" disabled={!input.trim()} aria-label="Envoyer"><ArrowUp size={20} strokeWidth={2.6} aria-hidden /></button>}
            </form>
            <p className="chat-note">
              {!empty && (
                <button type="button" onClick={() => setChoosing(!choosing)} aria-expanded={choosing}>
                  {country ? <><Flag country={country.key} />{country.label}</> : 'Choisir mon pays'}
                </button>
              )}
              <span>Une IA peut se tromper&nbsp;: vérifie les dates et les montants dans le guide.</span>
            </p>
          </footer>
        </section>
      </div>
    </>
  );
}
