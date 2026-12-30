'use client';

// Appel à l'action contextuel vers l'assistant Dalili, inséré après l'introduction (et l'encadré
// « Points clés ») de chaque article par app/blog/[slug]/page.tsx. Ouvre le widget existant
// (aucune nouvelle instance) et émet `cta_click` via l'attribut data-cta (components/AnalyticsListener.tsx).

import { openAssistant } from '@/components/OpenAssistantButton';

interface Props {
  /** Sujet affiché, ex. « le compte bloqué ». Optionnel. */
  topic?: string;
  /** Emplacement transmis à GA4 (cta_location). */
  location?: string;
}

export default function AssistantCTA({ topic, location = 'article_intro' }: Props) {
  return (
    <aside className="ask-cta" aria-label="Poser une question à l'assistant Dalili">
      <p>
        <b>Ton cas est différent&nbsp;?</b> Pose ta question{topic ? ` sur ${topic}` : ''} en français, en arabe ou en darija.
        L’assistant répond avec nos guides et cite ses sources.
      </p>
      <button type="button" onClick={() => openAssistant()} data-cta="assistant" data-cta-location={location}>Poser ma question</button>
    </aside>
  );
}
