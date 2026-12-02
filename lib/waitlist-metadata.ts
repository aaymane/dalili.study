// Fonctions pures des inscriptions à la liste d'attente (DATA-003) : sans import, pour être testées
// directement par `node --test` (scripts/waitlist.test.mjs). Écriture en base : lib/waitlist.ts.

/** Origines possibles d'une inscription (valeurs stockées dans `waitlist.source`). */
export const WAITLIST_SOURCES = ['calendrier', 'simulateur', 'comparateur', 'home', 'blog_cta', 'about', 'web'] as const;
export type WaitlistSource = (typeof WAITLIST_SOURCES)[number];

/** Ramène une valeur reçue du client à une origine connue (`web` par défaut). */
export function toWaitlistSource(value: unknown): WaitlistSource {
  const v = typeof value === 'string' ? value.trim() : '';
  return (WAITLIST_SOURCES as readonly string[]).includes(v) ? (v as WaitlistSource) : 'web';
}

const INTERNAL_PATH = /^\/[a-z0-9\-/]{0,150}$/;

/** Chemin interne sûr (ni domaine, ni paramètres, ni fragment), ou null. */
export function safeInternalPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  return INTERNAL_PATH.test(v) ? v : null;
}

export interface SignupContext {
  source: WaitlistSource;
  /** Page du formulaire (ex. l'article qui porte l'appel à l'action). */
  page?: string | null;
  /** Page d'entrée de la visite (chemin interne). */
  landing?: string | null;
  /** Résultat de l'outil (pays, rentrée, villes, budget…) ; jamais de donnée personnelle. */
  toolData?: Record<string, unknown> | null;
}

type Json = Record<string, unknown>;

/** Fusionne une nouvelle inscription dans `metadata` en conservant les clés existantes. */
export function mergeSignupMetadata(existing: unknown, signup: SignupContext, at: string): Json {
  const base: Json = existing && typeof existing === 'object' && !Array.isArray(existing) ? { ...(existing as Json) } : {};
  const sources = Array.isArray(base.sources) ? base.sources.filter((s): s is string => typeof s === 'string') : [];
  if (!sources.includes(signup.source)) sources.push(signup.source);
  const tools = base.tools && typeof base.tools === 'object' && !Array.isArray(base.tools) ? { ...(base.tools as Json) } : {};
  if (signup.toolData) tools[signup.source] = signup.toolData;
  const page = safeInternalPath(signup.page);
  const landing = safeInternalPath(signup.landing);
  return {
    ...base,
    sources,
    ...(Object.keys(tools).length ? { tools } : {}),
    signups: (typeof base.signups === 'number' ? base.signups : 0) + 1,
    last_source: signup.source,
    last_signup_at: at,
    ...(page && typeof base.first_page !== 'string' ? { first_page: page } : {}),
    ...(landing && typeof base.first_landing !== 'string' ? { first_landing: landing } : {}),
    ...(page ? { last_page: page } : {}),
    ...(landing ? { last_landing: landing } : {}),
  };
}
