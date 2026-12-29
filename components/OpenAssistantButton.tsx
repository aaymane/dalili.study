'use client';

// Opens the existing global assistant widget (rendered once in app/layout.tsx)
// from anywhere else in the app, without creating a second chat instance or
// prop-drilling state through the layout. AssistantWidget listens for this
// same event name and flips its own `open` state — see components/AssistantWidget.tsx.
const OPEN_ASSISTANT_EVENT = 'dalili:open-assistant';

/** `draft` : question écrite d'avance dans le champ, jamais envoyée sans l'étudiant. */
export function openAssistant(draft?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_ASSISTANT_EVENT, { detail: { draft } }));
}

export { OPEN_ASSISTANT_EVENT };

interface Props {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Identifiant du CTA pour l'événement GA4 cta_click (cf. components/AnalyticsListener.tsx). */
  ctaId?: string;
  /** Emplacement du CTA (ex. « hero », « article_intro »). */
  ctaLocation?: string;
}

export default function OpenAssistantButton({ children, className, style, ctaId = 'open_assistant', ctaLocation }: Props) {
  return (
    <button
      type="button"
      onClick={() => openAssistant()}
      className={className}
      style={style}
      data-cta={ctaId}
      {...(ctaLocation ? { 'data-cta-location': ctaLocation } : {})}
    >
      {children}
    </button>
  );
}
