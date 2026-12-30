'use client';

// Repère vivant à côté d'une date limite : « Encore 18 jours », « Dernier jour », « Date passée ».
// Les pages sont générées au build : sans ce calcul côté navigateur, une échéance passée resterait
// affichée comme si elle était à venir. La date elle-même est toujours servie dans le HTML ; ce
// repère n'est qu'un complément (rien n'est rendu côté serveur, la hauteur est réservée).

import { useSyncExternalStore } from 'react';

const DAY = 86_400_000;

/** Jours restants jusqu'à la date limite incluse, dans le fuseau du visiteur (négatif : passée). */
export function daysLeft(iso: string, now: Date): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
}

export function deadlineLabel(days: number): string {
  if (days < 0) return 'Date passée';
  if (days === 0) return 'Dernier jour';
  if (days === 1) return 'Encore 1 jour';
  return `Encore ${days} jours`;
}

const subscribe = () => () => {};

export default function DeadlineStatus({ date }: { date: string }) {
  const days = useSyncExternalStore<number | null>(subscribe, () => daysLeft(date, new Date()), () => null);
  const color = days === null || days < 0 ? 'var(--ink-soft)' : days <= 7 ? 'var(--bad)' : 'var(--good)';
  return (
    <span style={{ display: 'block', minHeight: '1.35em', fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.35, color, marginTop: 2 }}>
      {days === null ? '' : deadlineLabel(days)}
    </span>
  );
}
