// Point d'émission unique des événements GA4 (client uniquement).
// Plan de mesure, définitions et procédure de test : docs/seo/ANALYTICS-TRACKING.md
//
// Règles :
//  - AUCUNE donnée personnelle ni contenu de conversation : pas d'email, de nom, de téléphone,
//    de texte saisi, d'identifiant de compte. Seuls des identifiants techniques courts sont envoyés,
//    et toute chaîne libre passe par `clean()` (rejette tout ce qui ressemble à un email ou à du texte).
//  - Un événement de succès (lead, inscription) n'est émis qu'après une réponse serveur OK.
//  - GA4 n'est chargé qu'après consentement (components/ConsentManager.tsx, CONS-001) ; sans « Accepter »,
//    `track` ne fait rien. Les page_view sont gérés
//    par GA4 (mesure améliorée, historique du navigateur) : ne jamais en émettre manuellement.

import { rememberInvite } from '@/lib/app-invite';
import { sendGAEvent } from '@next/third-parties/google';
import { hasAnalyticsConsent } from '@/lib/consent';

/**
 * Étape du tunnel. Seuls `lead` (waitlist_signup) et `commercial` (partner_form_submit) sont de vraies
 * conversions, marquées « événements clés » dans GA4 ; `micro` et `activation` mesurent l'usage des outils
 * et de l'assistant (docs/seo/ANALYTICS-TRACKING.md).
 */
export type FunnelStage = 'micro' | 'activation' | 'lead' | 'commercial' | 'quality';

export type AssistantChannel = 'site' | 'app';
/** Outils interactifs de Dalili. */
export type ToolId = 'budget' | 'calendrier' | 'comparateur';
/** Origine d'une inscription à la liste d'attente (correspond aux formulaires du site). */
export type SignupSource = 'home' | 'blog_cta' | 'about' | 'web' | ToolId;
/** Nature du produit visé par un CTA, pour séparer outils, assistant, liste d'attente et contenus. */
export type CtaType = 'tool' | 'assistant' | 'waitlist' | 'checklist' | 'content' | 'external';

interface EventParams {
  /** Clic sur un appel à l'action vers un produit Dalili (assistant, outil, checklist). */
  cta_click: { cta_id: string; cta_location: string; cta_type: CtaType; destination?: string };
  /** Panneau de l'assistant ouvert. */
  assistant_open: { channel: AssistantChannel };
  /** 1re question réellement envoyée dans la session (activation produit). */
  assistant_first_question: { channel: AssistantChannel };
  /** Chaque question envoyée (usage). */
  assistant_question: { channel: AssistantChannel; follow_up: boolean };
  /** L'assistant n'a pas trouvé de réponse dans les guides (qualité). */
  assistant_fallback: { channel: AssistantChannel; follow_up: boolean };
  /** 1re interaction avec un outil. */
  simulator_start: { tool: ToolId };
  /** Résultat de l'outil affiché. */
  simulator_complete: { tool: ToolId };
  /** Formulaire email d'un outil visible à l'écran (une fois par outil et par chargement de page). */
  email_form_view: { tool: ToolId; form_location: string };
  /** PDF d'un outil envoyé par email (usage) ; `waitlist_opt_in` : case liste d'attente cochée. */
  tool_pdf_sent: { tool: ToolId; waitlist_opt_in: boolean };
  /** Téléchargement de la checklist PDF lancé. */
  checklist_download: { cta_location: string };
  /** NOUVEL inscrit confirmé par le serveur (réponse `waitlist: 'new'`) : conversion, événement clé. */
  waitlist_signup: { source: SignupSource };
  /** Formulaire partenaire accepté par le serveur (conversion commerciale). */
  partner_form_submit: { partner_kind: string };
}

export type AnalyticsEvent = keyof EventParams;

export const FUNNEL_STAGE: Record<AnalyticsEvent, FunnelStage> = {
  cta_click: 'micro',
  assistant_open: 'micro',
  simulator_start: 'micro',
  assistant_first_question: 'activation',
  assistant_question: 'activation',
  simulator_complete: 'activation',
  email_form_view: 'micro',
  tool_pdf_sent: 'activation',
  checklist_download: 'activation',
  waitlist_signup: 'lead',
  partner_form_submit: 'commercial',
  assistant_fallback: 'quality',
};

const SAFE_TOKEN = /^[a-z0-9/][a-z0-9_:/.-]{0,79}$/i;

/** Garde-fou : n'accepte qu'un identifiant technique court (jamais un email ni une phrase). */
export function clean(value: string): string {
  const v = value.trim();
  if (v.includes('@') || !SAFE_TOKEN.test(v)) return '(redacted)';
  return v;
}

export function track<E extends AnalyticsEvent>(event: E, params: EventParams[E]): void {
  if (typeof window === 'undefined' || !hasAnalyticsConsent()) return;
  const safe: Record<string, string | boolean> = { funnel_stage: FUNNEL_STAGE[event] };
  for (const [k, v] of Object.entries(params as Record<string, unknown>)) {
    if (typeof v === 'boolean') safe[k] = v;
    else if (typeof v === 'string') safe[k] = clean(v);
  }
  sendGAEvent('event', event, safe);
}

// ── Assistant ──────────────────────────────────────────────────────────────

const FIRST_QUESTION_KEY = 'dalili:assistant-first-question';

/** Émet assistant_question, et assistant_first_question une seule fois par session de navigation. */
export function trackAssistantQuestion(channel: AssistantChannel, followUp: boolean): void {
  if (!hasAnalyticsConsent()) return; // sans accord, pas non plus de marqueur de session
  track('assistant_question', { channel, follow_up: followUp });
  try {
    if (sessionStorage.getItem(FIRST_QUESTION_KEY)) return;
    sessionStorage.setItem(FIRST_QUESTION_KEY, '1');
  } catch {
    // sessionStorage indisponible (navigation privée stricte) : on émet quand même, une fois par montage.
  }
  track('assistant_first_question', { channel });
}

// ── Outils ─────────────────────────────────────────────────────────────────

const started = new Set<ToolId>();

const completed = new Set<string>();
const formsSeen = new Set<ToolId>();

/** simulator_complete, une fois par outil et par résultat distinct (`key`) dans le chargement de page. */
export function trackToolComplete(tool: ToolId, key: string): void {
  const id = `${tool}:${key}`;
  if (completed.has(id)) return;
  completed.add(id);
  track('simulator_complete', { tool });
}

/** email_form_view, une seule fois par outil et par chargement de page, même si plusieurs formulaires sont vus. */
export function trackFormView(tool: ToolId, formLocation: string): void {
  if (formsSeen.has(tool)) return;
  formsSeen.add(tool);
  track('email_form_view', { tool, form_location: formLocation });
}

/** Réponse des routes d'inscription : seul un nouvel inscrit compte comme conversion. */
export function trackSignupIfNew(source: SignupSource, response: unknown): void {
  if (response && typeof response === 'object' && 'waitlist' in response) rememberInvite();
  if (response && typeof response === 'object' && (response as { waitlist?: unknown }).waitlist === 'new') {
    track('waitlist_signup', { source });
  }
}

/** simulator_start, une seule fois par outil et par chargement de page. */
export function trackToolStart(tool: ToolId): void {
  if (started.has(tool)) return;
  started.add(tool);
  track('simulator_start', { tool });
}
