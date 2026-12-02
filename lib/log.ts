// Journal d'erreurs serveur sans donnée personnelle (DATA-002, 02/12/2026).
//
// En production, seul `console.error` survit à la compilation (`compiler.removeConsole` dans
// next.config.mjs) : ce module est le seul point d'écriture des erreurs côté serveur.
// Règles : jamais l'objet d'erreur complet (une erreur Postgres peut contenir la ligne refusée dans
// `details`), jamais d'email, de texte saisi ni de secret. Seuls le nom, le code, le statut et un
// message tronqué, dont les adresses email sont masquées, sont écrits.

type Detail = string | number | boolean | null | undefined;

const EMAIL = /[^\s@<>"'(),;:]+@[^\s@<>"'(),;:]+\.[a-z]{2,}/gi;
const MAX_LENGTH = 300;

/** Masque les adresses email, compacte les espaces et tronque un texte destiné aux journaux. */
export function redactLogText(text: string): string {
  return text.replace(EMAIL, '[email]').replace(/\s+/g, ' ').trim().slice(0, MAX_LENGTH);
}

/** Construit l'entrée de journal (exportée pour les tests). */
export function errorLogEntry(err?: unknown, details?: Record<string, Detail>): Record<string, Detail> {
  const e = typeof err === 'object' && err !== null ? (err as Record<string, unknown>) : {};
  const message =
    typeof err === 'string' ? err
    : typeof e.message === 'string' ? e.message
    : err == null ? ''
    : String(err);
  const entry: Record<string, Detail> = {};
  if (typeof e.name === 'string') entry.name = e.name;
  if (typeof e.code === 'string' || typeof e.code === 'number') entry.code = e.code;
  if (typeof e.status === 'number') entry.status = e.status;
  if (message) entry.message = redactLogText(message);
  for (const [key, value] of Object.entries(details ?? {})) {
    entry[key] = typeof value === 'string' ? redactLogText(value) : value;
  }
  return entry;
}

/** Écrit une erreur serveur sans donnée personnelle : `[scope] {"code":…,"message":…}`. */
export function logError(scope: string, err?: unknown, details?: Record<string, Detail>): void {
  console.error(`[${scope}]`, JSON.stringify(errorLogEntry(err, details)));
}
