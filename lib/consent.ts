// Consentement à la mesure d'audience (CONS-001, 03/12/2026), côté navigateur uniquement.
// Google Analytics n'est chargé qu'après un « Accepter » explicite (components/ConsentManager.tsx) ;
// avant ce choix ou après un refus, aucun script Google ni cookie `_ga` (règles CNIL sur les traceurs).
// Le choix est mémorisé dans localStorage, exempté de consentement car il sert seulement à le respecter.

export type AnalyticsConsent = 'granted' | 'denied';

const STORAGE_KEY = 'dalili-consent';
/** Durée de conservation du choix (accepté ou refusé) : 6 mois, puis la question est reposée. */
const CHOICE_MAX_AGE_MS = 183 * 24 * 60 * 60 * 1000;

/** Événement qui rouvre le bandeau (lien « Gérer les cookies » du pied de page et de /confidentialite). */
export const OPEN_COOKIE_SETTINGS_EVENT = 'dalili:open-cookie-settings';

// Repli si localStorage est indisponible (certaines navigations privées) : le choix vaut pour la visite.
let memoryChoice: AnalyticsConsent | null = null;

export function readConsent(): AnalyticsConsent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return memoryChoice;
    const parsed = JSON.parse(raw) as { analytics?: unknown; at?: unknown };
    const fresh = typeof parsed.at === 'number' && Date.now() - parsed.at < CHOICE_MAX_AGE_MS;
    if (fresh && (parsed.analytics === 'granted' || parsed.analytics === 'denied')) return parsed.analytics;
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    return memoryChoice;
  }
}

export function saveConsent(choice: AnalyticsConsent): void {
  memoryChoice = choice;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics: choice, at: Date.now() }));
  } catch {
    // Stockage refusé : le choix reste en mémoire pour la visite en cours.
  }
}

export function hasAnalyticsConsent(): boolean {
  return readConsent() === 'granted';
}

/** Supprime les cookies Google Analytics (`_ga`, `_ga_<ID>`), y compris ceux posés sur le domaine parent. */
export function clearAnalyticsCookies(): void {
  const names = document.cookie
    .split(';')
    .map(c => c.split('=')[0]?.trim() ?? '')
    .filter(n => /^_ga(_|$)|^_gid$|^_gat/.test(n));
  if (names.length === 0) return;
  const parts = window.location.hostname.split('.');
  const domains = [''];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join('.')}`);
  for (const name of names) {
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
}
