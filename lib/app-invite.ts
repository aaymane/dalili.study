// Invitation à l'application (components/AppSignup.tsx) : montrée une seule fois par navigateur.
// Simple préférence d'affichage, sans identifiant ni donnée personnelle.

const STORAGE_KEY = 'dalili-app-invite';

// Repli si localStorage est indisponible : l'invitation ne revient pas pendant la visite.
let seen = false;

export function wasInvited(): boolean {
  try {
    return seen || window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return seen;
  }
}

/** À appeler dès que la fenêtre s'est ouverte ou que la personne s'est inscrite, quel que soit le formulaire. */
export function rememberInvite(): void {
  seen = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Stockage refusé : mémoire de la visite seulement.
  }
}
