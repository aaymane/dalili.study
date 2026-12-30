'use client';

import { useSyncExternalStore } from 'react';

/**
 * Le billet de l'étudiant : ce qu'il choisit sur une page est retenu sur les autres.
 * Gardé dans son navigateur seulement (localStorage) ; seul le pays part avec une question posée à l'assistant, qui l'affiche. Il peut l'effacer depuis le billet.
 */
export interface Trip {
  country?: string;
  city?: { slug: string; name: string };
  uni?: { slug: string; name: string };
  /** Budget mensuel calculé par /simulateur, en euros. */
  budget?: number;
}

const KEY = 'dalili-billet';
const EMPTY: Trip = {};
const listeners = new Set<() => void>();
let current: Trip | null = null;

const place = (value: unknown) => {
  const item = value as { slug?: unknown; name?: unknown } | undefined;
  return typeof item?.slug === 'string' && /^[a-z0-9-]+$/.test(item.slug) && typeof item.name === 'string' ? { slug: item.slug, name: item.name } : undefined;
};

function load(): Trip {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown> | null;
    const trip: Trip = {
      country: typeof raw?.country === 'string' ? raw.country : undefined,
      city: place(raw?.city), uni: place(raw?.uni),
      budget: typeof raw?.budget === 'number' && Number.isFinite(raw.budget) ? raw.budget : undefined,
    };
    return trip;
  } catch { return EMPTY; }
}

const read = () => (current ??= load());
const tell = () => listeners.forEach((listener) => listener());
const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) { current = null; tell(); } };

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => { listeners.delete(listener); if (listeners.size === 0) window.removeEventListener('storage', onStorage); };
}

function write(trip: Trip) {
  current = trip;
  try { localStorage.setItem(KEY, JSON.stringify(trip)); } catch { /* stockage bloqué : le billet vaut pour la visite */ }
  tell();
}

/** Changer de ville retire l'université et le budget de l'ancienne : le billet reste cohérent. */
export function saveTrip(patch: Trip) {
  const now = read();
  const moved = 'city' in patch && patch.city?.slug !== now.city?.slug;
  write({ ...now, ...(moved && { uni: undefined, budget: undefined }), ...patch });
}
export const clearTrip = () => write(EMPTY);
export const useTrip = () => useSyncExternalStore(subscribe, read, () => EMPTY);

/** « Clermont-Ferrand » → la ville telle que le billet la garde. */
export const cityPlace = (name: string) => ({
  slug: `etudier-a-${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-')}`, name,
});
