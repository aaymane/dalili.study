'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';
import { Loader2, Send, ExternalLink, Sparkles, X } from 'lucide-react';
import { track, trackAssistantQuestion } from '@/lib/analytics';

interface SourceRef {
  title: string;
  url: string;
  category: string | null;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceRef[];
  isFallback?: boolean;
  isError?: boolean;
  pending?: boolean;
}

const STARTER_QUESTIONS = [
  'Quel est le montant du compte bloqué en 2026 ?',
  "Comment obtenir la carte Vitale en tant qu'étudiant étranger ?",
  'Quel score au TCF faut-il pour Campus France ?',
  'Comment trouver un garant pour un logement étudiant ?',
  'Combien coûte la médecine en école privée en France ?',
];

function newId(): string {
  return Math.random().toString(36).slice(2);
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

// Last few completed exchanges, so the API can resolve follow-ups like
// "Canada" or "donnez-moi les étapes". Only user→assistant pairs whose
// answer actually arrived — errored or in-flight turns are skipped. The
// server re-validates everything (lib/assistant/conversation.ts).
const HISTORY_EXCHANGES = 3;

function buildHistory(messages: ChatMessage[]): HistoryTurn[] {
  const pairs: HistoryTurn[][] = [];
  for (let i = 0; i < messages.length - 1; i++) {
    const user = messages[i];
    const answer = messages[i + 1];
    if (user.role === 'user' && answer.role === 'assistant' && !answer.pending && !answer.isError && answer.content) {
      pairs.push([
        { role: 'user', content: user.content },
        { role: 'assistant', content: answer.content },
      ]);
      i++;
    }
  }
  return pairs.slice(-HISTORY_EXCHANGES).flat();
}

async function streamAssistantResponse(
  question: string,
  history: HistoryTurn[],
  onEvent: (evt: Record<string, unknown>) => void
) {
  const res = await fetch('/api/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history, stream: true }),
  });

  if (res.status === 429) {
    onEvent({ type: 'error', message: 'Trop de questions envoyées. Réessaie dans quelques minutes.' });
    return;
  }
  if (!res.ok || !res.body) {
    onEvent({ type: 'error', message: 'Une erreur est survenue, réessaie dans un instant.' });
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim()) onEvent(JSON.parse(line));
    }
  }
  if (buffer.trim()) onEvent(JSON.parse(buffer));
}

// Renders the assistant's Markdown (headings, bold, lists, tables — Claude
// often structures answers this way) styled to match the dark theme. No
// rehype-raw plugin: embedded HTML in the model's output is shown as inert
// text rather than executed, which is what we want for untrusted LLM output.
const markdownComponents: Components = {
  p: ({ children }) => (
    <p style={{ margin: '0 0 8px', lineHeight: 1.6 }}>{children}</p>
  ),
  strong: ({ children }) => <strong style={{ color: '#fff', fontWeight: 700 }}>{children}</strong>,
  em: ({ children }) => <em style={{ fontStyle: 'italic' }}>{children}</em>,
  h1: ({ children }) => (
    <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '1rem', color: '#fff', margin: '10px 0 6px' }}>{children}</p>
  ),
  h2: ({ children }) => (
    <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.95rem', color: '#fff', margin: '10px 0 6px' }}>{children}</p>
  ),
  h3: ({ children }) => (
    <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.88rem', color: '#fff', margin: '8px 0 4px' }}>{children}</p>
  ),
  ul: ({ children }) => <ul style={{ margin: '4px 0 8px', paddingLeft: 18 }}>{children}</ul>,
  ol: ({ children }) => <ol style={{ margin: '4px 0 8px', paddingLeft: 18 }}>{children}</ol>,
  li: ({ children }) => <li style={{ marginBottom: 4, lineHeight: 1.6 }}>{children}</li>,
  a: ({ href, children }) => {
    if (!href) return <>{children}</>;
    if (href.startsWith('/')) {
      return <Link href={href} style={{ color: '#4d8fff', textDecoration: 'underline' }}>{children}</Link>;
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: '#4d8fff', textDecoration: 'underline' }}>
        {children}
      </a>
    );
  },
  code: ({ children }) => (
    <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 5px', borderRadius: 4, fontSize: '0.85em', fontFamily: 'ui-monospace, monospace' }}>
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre style={{ background: 'rgba(0,0,0,0.3)', padding: 10, borderRadius: 8, overflowX: 'auto', fontSize: '0.8rem', margin: '6px 0' }}>
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote style={{ borderLeft: '2px solid rgba(255,255,255,0.2)', paddingLeft: 10, margin: '6px 0', color: 'rgba(255,255,255,0.72)', fontStyle: 'italic' }}>
      {children}
    </blockquote>
  ),
  hr: () => <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)', margin: '10px 0' }} />,
  // Tables need their own horizontal scroll container — the chat bubble is
  // much narrower than a typical table (CLAUDE.md: wide content must scroll
  // in its own container, never the page).
  table: ({ children }) => (
    <div style={{ overflowX: 'auto', margin: '8px 0', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.78rem' }}>{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th style={{ textAlign: 'left', padding: '6px 10px', borderBottom: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontFamily: 'var(--font-montserrat)', fontWeight: 700, whiteSpace: 'nowrap' }}>
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td style={{ padding: '6px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.82)' }}>
      {children}
    </td>
  ),
};

function MarkdownMessage({ content }: { content: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
      {content}
    </ReactMarkdown>
  );
}

// Mobile layout (full-height sheet, keyboard-aware) below this width; must match app/globals.css.
const MOBILE_QUERY = '(max-width: 639px)';

/** CSS custom property for the opening cascade (delay = rank × 45 ms, app/globals.css). */
const rank = (i: number) => ({ '--i': i }) as CSSProperties;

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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(draft);
  const [pending, setPending] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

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
    const scroller = scrollRef.current;
    const pinned = !!scroller && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80;
    panel.style.setProperty('--vv-top', `${vv.offsetTop}px`);
    panel.style.setProperty('--vv-height', `${vv.height}px`);
    panel.dataset.keyboard = window.innerHeight - vv.height > 120 ? 'open' : 'closed';
    if (pinned && scroller) scroller.scrollTop = scroller.scrollHeight;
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
    const before = { html: html.style.overflow, body: body.style.overflow, y: window.scrollY };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = before.html;
      body.style.overflow = before.body;
      if (Math.abs(window.scrollY - before.y) > 1) window.scrollTo(0, before.y);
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

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || pending) return;

    const history = buildHistory(messages);
    const followUp = history.length > 0;
    // Émis à l'envoi effectif (question non vide, pas de requête en cours) — jamais le texte.
    trackAssistantQuestion('site', followUp);
    setInput('');
    setPending(true);
    setMessages(prev => [
      ...prev,
      { id: newId(), role: 'user', content: trimmed },
      { id: newId(), role: 'assistant', content: '', pending: true },
    ]);

    await streamAssistantResponse(trimmed, history, evt => {
      if (evt.type === 'fallback') track('assistant_fallback', { channel: 'site', follow_up: followUp });
      setMessages(prev => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (evt.type === 'fallback') {
          next[next.length - 1] = {
            ...last,
            pending: false,
            isFallback: true,
            content: String(evt.message ?? "Je n'ai pas cette information dans nos guides."),
            sources: (evt.suggestions as SourceRef[]) ?? [],
          };
        } else if (evt.type === 'text') {
          next[next.length - 1] = { ...last, pending: false, content: last.content + String(evt.delta ?? '') };
        } else if (evt.type === 'sources') {
          next[next.length - 1] = { ...last, sources: (evt.sources as SourceRef[]) ?? [] };
        } else if (evt.type === 'error') {
          next[next.length - 1] = {
            ...last,
            pending: false,
            isError: true,
            content: String(evt.message ?? 'Une erreur est survenue.'),
          };
        }
        return next;
      });
    });

    setPending(false);
  }

  const state = closing ? 'closing' : 'open';

  return (
    <>
      <div className="assistant-scrim" data-state={state} onClick={onClose} aria-hidden />
      <div ref={panelRef} className="assistant-panel" data-state={state}>
        <section
          role="dialog"
          aria-label="Assistant Dalili"
          className="assistant-surface"
          onAnimationEnd={e => {
            if (closing && e.target === e.currentTarget) onClosed();
          }}
        >
          <span className="assistant-flare" aria-hidden />
          <span className="assistant-aurora" aria-hidden />

          <header className="assistant-header">
            <div data-stagger style={rank(0)} className="assistant-avatar">
              <Sparkles size={18} color="#4d8fff" />
            </div>
            <div data-stagger style={rank(1)} className="min-w-0">
              <p style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.92rem', color: '#fff' }}>
                Assistant Dalili
              </p>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.74rem', color: 'rgba(255,255,255,0.72)' }}>
                Réponses basées uniquement sur nos guides vérifiés
              </p>
            </div>
            <button type="button" onClick={onClose} aria-label="Fermer l'assistant" className="assistant-close">
              <X size={18} />
            </button>
          </header>

          <div ref={scrollRef} data-lenis-prevent className="assistant-scroll">
            {messages.length === 0 && (
              <div className="flex flex-col gap-2">
                <p
                  data-stagger
                  style={{ ...rank(2), fontFamily: 'var(--font-dm-sans)', fontSize: '0.82rem', color: 'rgba(255,255,255,0.72)', marginBottom: 4 }}
                >
                  Pose une question sur le visa, le budget, le logement ou tes démarches. Quelques idées :
                </p>
                {STARTER_QUESTIONS.map((q, i) => (
                  <button key={q} type="button" data-stagger style={rank(3 + i)} onClick={() => ask(q)} className="assistant-starter">
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-3">
              {messages.map(m => (
                <div key={m.id} data-role={m.role} className={`assistant-bubble flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div style={{ maxWidth: '88%', minWidth: 0 }}>
                    <div
                      dir="auto"
                      style={{
                        fontFamily: 'var(--font-dm-sans)',
                        fontSize: '0.86rem',
                        lineHeight: 1.6,
                        color: m.role === 'user' ? '#fff' : 'rgba(255,255,255,0.9)',
                        background: m.role === 'user' ? 'rgba(1,77,248,0.25)' : 'rgba(255,255,255,0.05)',
                        border: m.isError ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(255,255,255,0.06)',
                        borderRadius: 14,
                        padding: '10px 14px',
                        overflowWrap: 'anywhere',
                        // pre-wrap only for plain text (user input, the pending
                        // placeholder) — Markdown output manages its own line
                        // breaks via real block elements, and pre-wrap on top of
                        // that would turn the model's soft-wrapped source text
                        // into unwanted literal line breaks.
                        whiteSpace: m.role === 'user' || m.pending ? 'pre-wrap' : 'normal',
                      }}
                    >
                      {m.pending ? (
                        <span className="flex items-center gap-2" style={{ color: 'rgba(255,255,255,0.72)' }}>
                          <span className="assistant-dots" aria-hidden>
                            <i />
                            <i />
                            <i />
                          </span>
                          Recherche dans nos guides…
                        </span>
                      ) : m.role === 'assistant' ? (
                        <MarkdownMessage content={m.content} />
                      ) : (
                        m.content
                      )}
                    </div>

                    {!!m.sources?.length && (
                      <div className="flex flex-col gap-1.5 mt-2">
                        {m.sources.map(s => (
                          <Link
                            key={s.url + s.title}
                            href={s.url}
                            className="flex items-center gap-2 transition-colors hover:bg-white/[0.06]"
                            style={{
                              fontFamily: 'var(--font-dm-sans)',
                              fontSize: '0.76rem',
                              color: '#4d8fff',
                              padding: '8px 12px',
                              borderRadius: 10,
                              border: '1px solid rgba(1,77,248,0.2)',
                              background: 'rgba(1,77,248,0.06)',
                            }}
                          >
                            <ExternalLink size={13} className="shrink-0" />
                            <span className="truncate">{s.title}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            data-stagger
            style={rank(4)}
            onSubmit={e => {
              e.preventDefault();
              ask(input);
            }}
            className="assistant-form"
          >
            {/* Never disabled while an answer loads: disabling a focused field closes the mobile keyboard and
                makes the whole page jump. `ask()` already ignores a second question during the answer. */}
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Pose ta question…"
              aria-label="Ta question"
              maxLength={300}
              enterKeyHint="send"
              autoComplete="off"
              className="assistant-input"
            />
            <button type="submit" disabled={pending || !input.trim()} aria-label="Envoyer" className="assistant-send">
              {pending ? <Loader2 size={15} color="#fff" className="animate-spin" /> : <Send size={15} color="#fff" />}
            </button>
          </form>

          <p className="assistant-disclaimer">Généré à partir de nos guides — vérifie les infos critiques sur les sources officielles.</p>
        </section>
      </div>
    </>
  );
}
