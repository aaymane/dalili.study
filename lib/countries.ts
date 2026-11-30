// Piliers « Étudier en France depuis … » : source unique pour le hub /pays, le footer et le maillage.
// Dérivé de PAYS_INFO (lib/calendrier-data.ts) pour ne pas dupliquer libellés et liens.

import { PAYS_INFO } from '@/lib/calendrier-data';

export interface CountryPillar {
  /** Clé de PAYS_INFO et de CLUSTER_MAP (lib/blog.ts). */
  key: string;
  label: string;
  emoji: string;
  /** Chemin de la page pilier (/pays/… ou, à défaut, le guide de référence du blog). */
  path: string;
  campusFrancePath: string;
  visaPath: string;
  tcfRequired: boolean;
}

const toPath = (url: string) => url.replace(/^https?:\/\/[^/]+/, '') || '/';

/** Pays couverts par un pilier dédié, dans l'ordre d'affichage. */
export const COUNTRY_PILLARS: readonly CountryPillar[] = Object.entries(PAYS_INFO)
  .filter(([, info]) => toPath(info.paysLink) !== '/blog')
  .map(([key, info]) => ({
    key,
    label: info.label,
    emoji: info.emoji,
    path: toPath(info.paysLink),
    campusFrancePath: toPath(info.cfLink),
    visaPath: toPath(info.visaLink),
    tcfRequired: info.tcfRequired,
  }));

/** Article « depuis {pays} » : préposition correcte pour les libellés de liens. */
export function depuis(label: string): string {
  const elided = /^[AEIOUÉÈÂ]/i.test(label);
  const masculine = ['Maroc', 'Sénégal', 'Cameroun', 'Liban'].includes(label);
  if (label === "Côte d'Ivoire") return "depuis la Côte d'Ivoire";
  if (elided) return `depuis l'${label}`;
  return masculine ? `depuis le ${label}` : `depuis la ${label}`;
}
