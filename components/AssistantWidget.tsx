'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { MessageCircle, X } from 'lucide-react';
import { OPEN_ASSISTANT_EVENT } from './OpenAssistantButton';

// Loaded only once the user shows intent (hover, focus, touch) or opens the
// widget — keeps the chat logic (fetch/stream handling, Markdown) out of every
// page's initial JS, while the first opening still feels instant.
const loadPanel = () => import('./AssistantPanel');
const AssistantPanel = dynamic(loadPanel, { ssr: false });

// 'closing' keeps the panel mounted while it folds back into the button (styles: app/globals.css, « Assistant Dalili »).
type Phase = 'closed' | 'open' | 'closing';

export default function AssistantWidget() {
  const [phase, setPhase] = useState<Phase>('closed');
  const [openings, setOpenings] = useState(0);
  const [draft, setDraft] = useState('');
  const fabRef = useRef<HTMLButtonElement>(null);
  const open = phase === 'open';

  const phaseRef = useRef<Phase>('closed');
  phaseRef.current = phase;

  const show = useCallback(() => {
    if (phaseRef.current === 'open') return;
    setOpenings(n => n + 1);
    setPhase('open');
  }, []);
  const close = useCallback(() => setPhase(p => (p === 'open' ? 'closing' : p)), []);
  const closed = useCallback(() => {
    setPhase(p => (p === 'closing' ? 'closed' : p));
    // Focus returns to the button only if it was in the panel (about to unmount), never stolen from the page.
    const active = document.activeElement;
    if (!active || active === document.body || active.closest('.assistant-panel')) fabRef.current?.focus({ preventScroll: true });
  }, []);

  // Lets other pages (e.g. /assistant) open this same widget instance via a
  // plain window event instead of duplicating the chat UI/logic elsewhere.
  useEffect(() => {
    const onOpen = (event: Event) => {
      setDraft((event as CustomEvent<{ draft?: string } | null>).detail?.draft ?? '');
      show();
    };
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpen);
  }, [show]);

  const preload = () => void loadPanel();

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        data-assistant-fab
        onClick={() => {
          if (open) return close();
          setDraft('');
          show();
        }}
        onPointerEnter={preload}
        onFocus={preload}
        onTouchStart={preload}
        aria-label={open ? "Fermer l'assistant Dalili" : "Poser une question à l'assistant Dalili"}
        aria-expanded={open}
        className="assistant-fab"
      >
        {openings > 0 ? <span key={openings} className="assistant-fab__ring" aria-hidden /> : null}
        <MessageCircle className="assistant-fab__icon assistant-fab__icon--chat" size={22} color="#fff" strokeWidth={2.25} aria-hidden />
        <X className="assistant-fab__icon assistant-fab__icon--close" size={22} color="#fff" strokeWidth={2.25} aria-hidden />
      </button>
      {phase !== 'closed' ? (
        <AssistantPanel draft={draft} closing={phase === 'closing'} onClose={close} onClosed={closed} originRef={fabRef} />
      ) : null}
    </>
  );
}
