'use client';

// Appel à l'action contextuel vers l'assistant Dalili, inséré après l'introduction (et l'encadré
// « Points clés ») de chaque article par app/blog/[slug]/page.tsx. Ouvre le widget existant
// (aucune nouvelle instance) et émet `cta_click` via l'attribut data-cta (components/AnalyticsListener.tsx).

import { MessageCircle } from 'lucide-react';
import { openAssistant } from '@/components/OpenAssistantButton';

interface Props {
  /** Sujet affiché, ex. « le compte bloqué ». Optionnel. */
  topic?: string;
  /** Emplacement transmis à GA4 (cta_location). */
  location?: string;
}

export default function AssistantCTA({ topic, location = 'article_intro' }: Props) {
  return (
    <aside
      aria-label="Poser une question à l'assistant Dalili"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        flexWrap: 'wrap',
        margin: '28px 0 36px',
        padding: '18px 22px',
        borderRadius: 14,
        border: '1px solid rgba(77,143,255,0.22)',
        background: 'linear-gradient(135deg, rgba(1,77,248,0.08) 0%, rgba(1,4,16,0.6) 100%)',
      }}
    >
      <MessageCircle size={22} strokeWidth={2} color="#4d8fff" aria-hidden="true" style={{ flexShrink: 0 }} />
      <p style={{ flex: '1 1 260px', margin: 0, fontFamily: 'var(--font-dm-sans)', fontSize: '0.92rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.9)' }}>
        <strong style={{ color: '#fff' }}>Ta situation est particulière ?</strong>{' '}
        Pose ta question{topic ? ` sur ${topic}` : ''} à l&apos;assistant Dalili, en français, en arabe ou en darija.
        Il répond à partir de nos guides vérifiés et cite ses sources.
      </p>
      <button
        type="button"
        onClick={openAssistant}
        data-cta="assistant"
        data-cta-location={location}
        style={{
          flexShrink: 0,
          padding: '11px 20px',
          border: 'none',
          borderRadius: 10,
          background: '#014DF8',
          color: '#fff',
          cursor: 'pointer',
          fontFamily: 'var(--font-montserrat)',
          fontWeight: 700,
          fontSize: '0.6875rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}
      >
        Poser ma question
      </button>
    </aside>
  );
}
