'use client';

import { memo, useEffect, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, ChevronRight, Copy, HeartHandshake, RotateCcw, Square, Volume2 } from 'lucide-react';
import type { SourceRef, Turn } from '@/lib/assistant-chat';

// Pas de rehype-raw : du HTML écrit par le modèle s'affiche comme du texte, il ne s'exécute jamais.
const markdown: Components = {
  h1: ({ children }) => <h3>{children}</h3>,
  h2: ({ children }) => <h3>{children}</h3>,
  h3: ({ children }) => <h3>{children}</h3>,
  a: ({ href, children }) => !href ? <>{children}</> : href.startsWith('/') ? <Link href={href}>{children}</Link>
    : <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  table: ({ children }) => <div className="chat-table"><table>{children}</table></div>,
};
const Text = memo(function Text({ children }: { children: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdown}>{tidy(children)}</ReactMarkdown>;
});

/** Un montant ou une ponctuation ne passe pas seul à la ligne. */
const tidy = (text: string) => text.replace(/(\d) (?=\d{3}(?!\d)|€|%|h\b)/g, '$1\u00a0').replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0');
const spoken = (text: string) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_#`|>]/g, ' ');

/** Les guides cités, un billet par guide. Le lien ferme le chat (AssistantPanel). */
function Guides({ sources, title }: { sources: SourceRef[]; title: string }) {
  const guides = sources.filter((s, i) => sources.findIndex((x) => x.url === s.url) === i);
  if (!guides.length) return null;
  return (
    <div className="chat-guides">
      <p>{title}</p>
      {guides.map((s, i) => (
        <Link key={s.url} href={s.url} className="chat-guide" style={{ animationDelay: `${i * 70}ms` }}>
          <span>{s.title}</span>
          <ChevronRight size={18} aria-hidden />
        </Link>
      ))}
    </div>
  );
}

function Tools({ turn }: { turn: Turn }) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel(); }, [canSpeak]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(turn.answer); } catch { return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const speak = () => {
    window.speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const voice = new SpeechSynthesisUtterance(spoken(turn.answer));
    voice.lang = turn.lang === 'en' ? 'en-GB' : turn.lang === 'fr' ? 'fr-FR' : 'ar';
    voice.onend = voice.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(voice);
  };

  return (
    <div className="chat-tools">
      <button type="button" onClick={copy}>{copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}<span aria-live="polite">{copied ? 'Copié' : 'Copier'}</span></button>
      {canSpeak && <button type="button" onClick={speak} aria-pressed={speaking}>{speaking ? <Square size={14} aria-hidden /> : <Volume2 size={17} aria-hidden />}{speaking ? 'Arrêter' : 'Écouter'}</button>}
    </div>
  );
}

export default function Answer({ turn, onRetry }: { turn: Turn; onRetry: () => void }) {
  const settled = turn.state === 'done' || turn.state === 'fallback';
  if (turn.state === 'error') {
    return (
      <div className="chat-error" role="alert">
        <p>{turn.answer}</p>
        <button type="button" onClick={onRetry}><RotateCcw size={16} aria-hidden />Réessayer</button>
      </div>
    );
  }
  return (
    <>
      {turn.answer
        ? <div className="chat-answer" dir="auto" data-writing={turn.state === 'writing' || undefined}><Text>{turn.answer}</Text></div>
        : <div className="chat-wait" aria-hidden><i /><i /><i /></div>}
      {turn.flags.includes('distress') && (
        <a className="chat-help" href="tel:3114">
          <HeartHandshake size={20} aria-hidden />
          <span><strong>Tu n’es pas seul·e. Appelle le 3114.</strong>Gratuit et confidentiel, en France, à toute heure. En danger immédiat&nbsp;: le 15 ou le 112.</span>
        </a>
      )}
      {settled && <Guides sources={turn.sources} title={turn.state === 'fallback' ? 'Les guides les plus proches' : 'Les guides utilisés'} />}
      {turn.state === 'fallback' && <Link className="chat-more" href="/contact">Il manque un guide&nbsp;? Dis-le-nous</Link>}
      {settled && turn.flags.includes('legal') && <p className="chat-legal">Cette réponse t’informe, elle ne remplace pas un conseil juridique.</p>}
      {turn.state === 'done' && <Tools turn={turn} />}
    </>
  );
}
