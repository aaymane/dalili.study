// Contexte envoyé avec une inscription à la liste d'attente (DATA-003, 02/12/2026), côté navigateur.
// Chemins internes uniquement : jamais d'URL complète, de paramètres (UTM compris) ni de fragment.
// Le serveur revalide chaque chemin (`safeInternalPath` dans lib/waitlist.ts).

export interface SignupContextPayload {
  /** Page qui porte le formulaire. */
  page: string;
  /** Page d'entrée de la visite (document chargé en premier), même après une navigation interne. */
  landing: string | null;
}

export function signupContext(): SignupContextPayload {
  if (typeof window === 'undefined') return { page: '', landing: null };
  let landing: string | null = null;
  try {
    const [entry] = performance.getEntriesByType('navigation');
    if (entry?.name) {
      const url = new URL(entry.name);
      if (url.origin === window.location.origin) landing = url.pathname;
    }
  } catch {
    // API de performance indisponible : la page du formulaire suffit.
  }
  return { page: window.location.pathname, landing };
}
