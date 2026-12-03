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
export function mergeSignupMetadata(existing: unknown, signup: SignupContext, at: string, originalSource?: string | null): Json {
  const base: Json = existing && typeof existing === 'object' && !Array.isArray(existing) ? { ...(existing as Json) } : {};
  // Ligne antérieure à DATA-003 (aucun historique) : sa première inscription est comptée et son origine
  // d'origine reprise dans `sources` ; sa page d'entrée réelle est inconnue, donc first_* n'est pas écrit.
  const legacy = originalSource !== undefined && typeof base.signups !== 'number';
  const sources = Array.isArray(base.sources) ? base.sources.filter((s): s is string => typeof s === 'string') : [];
  if (legacy && typeof originalSource === 'string' && originalSource && !sources.includes(originalSource)) sources.push(originalSource);
  if (!sources.includes(signup.source)) sources.push(signup.source);
  const tools = base.tools && typeof base.tools === 'object' && !Array.isArray(base.tools) ? { ...(base.tools as Json) } : {};
  if (signup.toolData) tools[signup.source] = signup.toolData;
  const page = safeInternalPath(signup.page);
  const landing = safeInternalPath(signup.landing);
  return {
    ...base,
    sources,
    ...(Object.keys(tools).length ? { tools } : {}),
    signups: (typeof base.signups === 'number' ? base.signups : legacy ? 1 : 0) + 1,
    last_source: signup.source,
    last_signup_at: at,
    ...(page && !legacy && typeof base.first_page !== 'string' ? { first_page: page } : {}),
    ...(landing && !legacy && typeof base.first_landing !== 'string' ? { first_landing: landing } : {}),
    ...(page ? { last_page: page } : {}),
    ...(landing ? { last_landing: landing } : {}),
  };
}

/** Valeur de `metadata.signups`, qui sert de numéro de version pour les écritures concurrentes (null : absente). */
export function signupVersion(metadata: unknown): number | null {
  const m = metadata && typeof metadata === 'object' && !Array.isArray(metadata) ? (metadata as Json) : {};
  return typeof m.signups === 'number' ? m.signups : null;
}

/** Accès minimal à la table `waitlist` : Supabase dans lib/waitlist.ts, mémoire dans les tests. Chaque méthode lève en cas d'erreur. */
export interface WaitlistStore {
  /** Insère la ligne si l'email est nouveau ; renvoie false, sans rien modifier, s'il existe déjà. */
  insertIfNew(row: { email: string; source: WaitlistSource; simulateur_data: Json | null; metadata: Json }): Promise<boolean>;
  read(email: string): Promise<{ source: string | null; metadata: unknown } | null>;
  /** Écrit `patch` seulement si `metadata.signups` vaut toujours `version` (null : absente) ; renvoie false sinon. */
  updateIfVersion(email: string, version: number | null, patch: Json): Promise<boolean>;
}

/** `new` : nouvel inscrit (conversion) ; `existing` : inscrit déjà présent, historique complété. */
export type SignupOutcome = 'new' | 'existing';

/**
 * Enregistre une inscription sans écraser l'origine ni l'historique d'un inscrit existant.
 * Deux requêtes simultanées pour le même email ne peuvent pas effacer l'historique l'une de l'autre :
 * la mise à jour est conditionnée à la version lue (verrou optimiste), et relue puis refusionnée en cas de conflit.
 */
/**
 * Inscription de test (procédure DATA-005) : alias Gmail du type `prenom+s8test@gmail.com`.
 * Elle suit le circuit réel mais porte `metadata.test = true`, pour être exclue des KPI commerciaux.
 */
export function isTestEmail(email: string): boolean {
  const local = email.split('@')[0] ?? '';
  return /\+[a-z0-9-]*test[a-z0-9-]*$/i.test(local);
}

export async function applyWaitlistSignup(store: WaitlistStore, email: string, signup: SignupContext, at: string, maxAttempts = 5): Promise<SignupOutcome> {
  const flag = (m: Json): Json => (isTestEmail(email) ? { ...m, test: true } : m);
  const newRow = () => ({ email, source: signup.source, simulateur_data: (signup.toolData ?? null) as Json | null, metadata: flag(mergeSignupMetadata({}, signup, at)) });
  if (await store.insertIfNew(newRow())) return 'new';
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const row = await store.read(email);
    if (!row) {
      if (await store.insertIfNew(newRow())) return 'new';
      continue;
    }
    const patch: Json = { metadata: flag(mergeSignupMetadata(row.metadata, signup, at, row.source ?? null)) };
    if (signup.toolData && row.source === signup.source) patch.simulateur_data = signup.toolData;
    if (await store.updateIfVersion(email, signupVersion(row.metadata), patch)) return 'existing';
  }
  throw new Error(`waitlist update conflict after ${maxAttempts} attempts`);
}
