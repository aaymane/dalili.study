// Single source of truth for regulatory figures (visa resources, CVEC, tuition
// fees, exemption caps) that are rendered in components/tools across the site.
// Never hardcode one of these amounts directly in a component — import it
// from here so a change in the law only needs to be edited in one place.
//
// Each figure holds a chronological list of "tiers": the value in force
// during a given [validFrom, validUntil) window. `getTierAt()` resolves the
// tier that applies at a given date (defaults to now), so callers can render
// the correct amount automatically as legal thresholds change over time —
// no manual edit needed when a transition date is crossed.

export interface FigureTier {
  value: number;
  unit: string;
  /** ISO date (YYYY-MM-DD), inclusive — when this tier starts applying. */
  validFrom: string;
  /** ISO date (YYYY-MM-DD), exclusive — when this tier stops applying. Omitted = still current. */
  validUntil?: string;
  /** URL of the official source (Légifrance, service-public.fr, campusfrance.org...). */
  source: string;
  /** Human-readable citation, e.g. "Décret n° 2026-526 du 22 juin 2026". */
  sourceLabel: string;
}

export interface RegulatoryFigure {
  id: string;
  label: string;
  tiers: FigureTier[];
}

export const REGULATORY_FIGURES = {
  compteBloqueMensuel: {
    id: 'compte-bloque-mensuel',
    label: 'Ressources mensuelles exigées pour le visa/titre de séjour étudiant',
    tiers: [
      {
        value: 615,
        unit: '€/mois',
        validFrom: '2002-01-01',
        validUntil: '2026-08-01',
        source: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2231',
        sourceLabel: 'Service-public.fr',
      },
      {
        value: 877.5,
        unit: '€/mois',
        validFrom: '2026-08-01',
        validUntil: '2026-12-01',
        source: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054300340',
        sourceLabel: 'Décret n° 2026-526 du 22 juin 2026',
      },
      {
        // 47 % du SMIC brut mensuel, qui passe à 1 897,35 € le 1er décembre 2026 (décret n° 2026-1082).
        value: 891.8,
        unit: '€/mois',
        validFrom: '2026-12-01',
        source: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2231',
        sourceLabel: 'Service-public.fr — « ressources mensuelles au moins égales à 891,8 € » (47 % du SMIC brut revalorisé par le décret n° 2026-1082 du 25 novembre 2026), vérifié le 01/12/2026',
      },
    ],
  },
  cvec: {
    id: 'cvec',
    label: 'CVEC — Contribution Vie Étudiante et de Campus',
    tiers: [
      {
        value: 105,
        unit: '€',
        validFrom: '2025-09-01',
        validUntil: '2026-09-01',
        source: 'https://cvec.etudiant.gouv.fr',
        sourceLabel: 'CNOUS 2025-2026',
      },
      {
        value: 105,
        unit: '€',
        validFrom: '2026-09-01',
        source: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F36520/2',
        sourceLabel: 'Service-public.fr 2026-2027',
      },
    ],
  },
  fraisScolariteLicence: {
    id: 'frais-scolarite-licence',
    label: 'Frais de scolarité Licence (droits différenciés hors UE)',
    tiers: [
      {
        value: 2895,
        unit: '€/an',
        validFrom: '2025-09-01',
        validUntil: '2026-09-01',
        source: 'https://www.campusfrance.org/fr/cout-etudes-superieures-france-frais-inscription',
        sourceLabel: 'MESR / Campus France 2025-2026',
      },
      {
        value: 2902,
        unit: '€/an',
        validFrom: '2026-09-01',
        source: 'https://www.campusfrance.org/fr/cout-etudes-superieures-france-frais-inscription',
        sourceLabel: 'Campus France 2026-2027',
      },
    ],
  },
  fraisScolariteMaster: {
    id: 'frais-scolarite-master',
    label: 'Frais de scolarité Master (droits différenciés hors UE)',
    tiers: [
      {
        value: 3941,
        unit: '€/an',
        validFrom: '2025-09-01',
        validUntil: '2026-09-01',
        source: 'https://www.campusfrance.org/fr/cout-etudes-superieures-france-frais-inscription',
        sourceLabel: 'MESR / Campus France 2025-2026',
      },
      {
        value: 3950,
        unit: '€/an',
        validFrom: '2026-09-01',
        source: 'https://www.campusfrance.org/fr/cout-etudes-superieures-france-frais-inscription',
        sourceLabel: 'Campus France 2026-2027',
      },
    ],
  },
  fraisScolariteDoctorat: {
    id: 'frais-scolarite-doctorat',
    label: 'Frais de scolarité Doctorat (tarif unique)',
    tiers: [
      {
        value: 397,
        unit: '€/an',
        validFrom: '2025-09-01',
        validUntil: '2026-09-01',
        source: 'https://www.campusfrance.org/fr/cout-etudes-superieures-france-frais-inscription',
        sourceLabel: 'MESR / Campus France 2025-2026',
      },
      {
        value: 398,
        unit: '€/an',
        validFrom: '2026-09-01',
        source: 'https://www.campusfrance.org/fr/cout-etudes-superieures-france-frais-inscription',
        sourceLabel: 'Campus France 2026-2027',
      },
    ],
  },
  exonerationFraisScolaritePlafond: {
    id: 'exoneration-frais-scolarite-plafond',
    label: "Plafond d'exonération discrétionnaire des frais de scolarité (% d'étudiants hors UE par université)",
    tiers: [
      {
        value: 30,
        unit: '%',
        validFrom: '2026-09-01',
        validUntil: '2027-09-01',
        source: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054113646',
        sourceLabel: 'Décret n° 2026-385 du 19 mai 2026',
      },
      {
        value: 25,
        unit: '%',
        validFrom: '2027-09-01',
        validUntil: '2028-09-01',
        source: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054113646',
        sourceLabel: 'Décret n° 2026-385 du 19 mai 2026',
      },
      {
        value: 20,
        unit: '%',
        validFrom: '2028-09-01',
        source: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054113646',
        sourceLabel: 'Décret n° 2026-385 du 19 mai 2026',
      },
    ],
  },
  fraisCefMaroc: {
    id: 'frais-cef-maroc',
    label: 'Frais de dossier de la procédure Campus France (Études en France) au Maroc',
    tiers: [
      {
        value: 1900,
        unit: 'MAD',
        validFrom: '2026-10-01',
        source: 'https://www.maroc.campusfrance.org/les-frais-de-dossier-de-campus-france',
        sourceLabel: 'Campus France Maroc — « Les frais sont de 1900 Dhs », un paiement pour 10/2026-09/2027, relevé le 01/12/2026',
      },
    ],
  },
  tcfMaroc: {
    id: 'tcf-maroc',
    label: 'Prix du TCF Tout public (mobilité étudiante) — Institut français du Maroc (Casablanca, Rabat, Marrakech, Fès)',
    tiers: [
      {
        value: 1900,
        unit: 'MAD',
        validFrom: '2026-11-30',
        source: 'https://if-maroc.org/casablanca/certifications/',
        sourceLabel: 'Institut français du Maroc — pages certifications de Casablanca, Rabat, Marrakech et Fès (« 1900 Dhs »), relevé le 01/12/2026 (autres villes non vérifiées)',
      },
    ],
  },
  tcfTunisie: {
    id: 'tcf-tunisie',
    label: "Prix du TCF tout public (épreuves obligatoires) — Institut français de Tunisie (tous pôles)",
    tiers: [
      {
        value: 335,
        unit: 'TND',
        validFrom: '2026-12-02',
        source: 'https://www.institutfrancais-tunisie.com/examens/tcf-tp-so-tcf-irn/',
        sourceLabel: 'Institut français de Tunisie — page TCF tout public (« 335 DT », épreuves obligatoires), relevé le 02/12/2026',
      },
    ],
  },
  tcfTunisieExpressionEcrite: {
    id: 'tcf-tunisie-expression-ecrite',
    label: "Prix du TCF tout public + épreuve d'expression écrite (exigée pour la DAP par Campus France Tunisie) — Institut français de Tunisie",
    tiers: [
      {
        value: 555,
        unit: 'TND',
        validFrom: '2026-12-02',
        source: 'https://www.institutfrancais-tunisie.com/examens/tcf-tp-so-tcf-irn/',
        sourceLabel: 'Institut français de Tunisie — page TCF tout public (« 555 DT », épreuves obligatoires + expression écrite), relevé le 02/12/2026',
      },
    ],
  },
  fraisCefTunisie: {
    id: 'frais-cef-tunisie',
    label: 'Frais de dossier de la procédure Campus France (Études en France) en Tunisie',
    tiers: [
      {
        value: 400,
        unit: 'TND',
        validFrom: '2026-10-01',
        source: 'https://www.tunisie.campusfrance.org/calendrier-des-procedures-20262027-documentation-campus-france',
        sourceLabel: 'Campus France Tunisie — procédure rentrée 2027 (« frais de dossier (400 TND) »), relevé le 30/11/2026',
      },
    ],
  },
  fraisCefLiban: {
    id: 'frais-cef-liban',
    label: 'Frais de validation de dossier de la procédure Campus France (Études en France) au Liban',
    tiers: [
      {
        value: 320,
        unit: '€',
        validFrom: '2026-10-01',
        source: 'https://www.liban.campusfrance.org/poursuivre-ses-etudes-en-1ere-annee-universitaire-apres-un-bac-libanais-ou-dans-un-cycle-d',
        sourceLabel: 'Campus France Liban — pages des procédures DAP et hors DAP, rentrée 2027/2028 (« Frais de validation de dossier : 320 euros »), relevé le 01/12/2026',
      },
    ],
  },
  fraisConsulairesVisaLongSejour: {
    id: 'frais-consulaires-visa-long-sejour',
    label: 'Frais du visa long séjour études, tarif plein (50 € avec la procédure Études en France ; hors frais du prestataire)',
    tiers: [
      {
        value: 99,
        unit: '€',
        validFrom: '2025-01-01',
        source: 'https://france-visas.gouv.fr/documents/d/france-visas/frais-de-visa-francais',
        sourceLabel: 'France-Visas — grille « Frais de visa » (99 €, réduit à 50 € si le dossier est examiné par un Centre pour les études en France), relevée le 27/12/2026',
      },
    ],
  },
  repasCrous: {
    id: 'repas-crous',
    label: 'Repas au restaurant universitaire CROUS (tous les étudiants)',
    tiers: [
      {
        value: 1,
        unit: '€',
        validFrom: '2026-05-04',
        source: 'https://www.etudiant.gouv.fr/fr/comment-beneficier-du-repas-crous-1-eu-3123',
        sourceLabel: 'etudiant.gouv.fr — « Comment bénéficier du repas Crous à 1 € ? » (« Tous les étudiants peuvent bénéficier du repas à 1 € »), relevé le 01/12/2026',
      },
    ],
  },
  taxeValidationVlsTs: {
    id: 'taxe-validation-vls-ts',
    label: 'Taxe de validation du visa étudiant (VLS-TS) sur l’ANEF',
    tiers: [
      {
        value: 50,
        unit: '€',
        validFrom: '2002-01-01',
        validUntil: '2026-05-01',
        source: 'https://www.service-public.gouv.fr/particuliers/actualites/A18881',
        sourceLabel: 'Service-public.fr — tarif minoré étudiant avant le 1er mai 2026',
      },
      {
        value: 100,
        unit: '€',
        validFrom: '2026-05-01',
        source: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2231',
        sourceLabel: 'Service-public.fr — loi n° 2026-103 du 19 février 2026, art. 128',
      },
    ],
  },
  plafondC2sGratuite: {
    id: 'plafond-c2s-gratuite',
    label: 'Plafond de ressources de la complémentaire santé solidaire gratuite (une personne seule, métropole)',
    tiers: [
      {
        value: 10421,
        unit: '€/an',
        validFrom: '2026-04-01',
        source: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F10027',
        sourceLabel: 'Service-public.fr — page vérifiée par l’administration le 1er juillet 2026, relue le 28/12/2026',
      },
    ],
  },
  smicHoraire: {
    id: 'smic-horaire',
    label: 'SMIC horaire brut (métropole)',
    tiers: [
      {
        value: 12.31,
        unit: '€/h',
        validFrom: '2026-06-01',
        validUntil: '2026-12-01',
        source: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2300',
        sourceLabel: 'Arrêté du 22 mai 2026 relatif au relèvement du SMIC',
      },
      {
        value: 12.51,
        unit: '€/h',
        validFrom: '2026-12-01',
        source: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055143987',
        sourceLabel: 'Décret n° 2026-1082 du 25 novembre 2026 (JORF du 26/11/2026), « à compter du 1er décembre 2026 » ; 1 897,35 € brut mensuel (service-public F2300, vérifié le 01/12/2026)',
      },
    ],
  },
  heuresTravailEtudiant: {
    id: 'heures-travail-etudiant',
    label: 'Durée maximale de travail par an pour un étudiant étranger (hors UE)',
    tiers: [
      {
        value: 964,
        unit: 'h/an',
        validFrom: '2002-01-01',
        source: 'https://www.service-public.gouv.fr',
        sourceLabel: 'Service-public.fr — 60 % de la durée légale (1 607 h)',
      },
    ],
  },
  heuresTravailEtudiantAlgerien: {
    id: 'heures-travail-etudiant-algerien',
    label: 'Durée maximale de travail par an pour un étudiant algérien',
    tiers: [
      {
        value: 803,
        unit: 'h/an',
        validFrom: '2002-01-01',
        source: 'https://www.legifrance.gouv.fr',
        sourceLabel: 'Accord franco-algérien du 27 décembre 1968 — 50 % de la durée légale',
      },
    ],
  },
  gratificationStageHoraire: {
    id: 'gratification-stage-horaire',
    label: 'Gratification minimale d’un stagiaire, par heure de stage (stage de plus de 2 mois)',
    tiers: [
      {
        value: 4.5,
        unit: '€/h',
        validFrom: '2026-01-01',
        validUntil: '2027-01-01',
        source: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F32131',
        sourceLabel: 'Service-public.fr F32131, vérifié le 01/01/2026 : 15 % du plafond horaire de la sécurité sociale (30 € en 2026), relevé le 01/12/2026',
      },
    ],
  },
} as const satisfies Record<string, RegulatoryFigure>;

export type RegulatoryFigureId = keyof typeof REGULATORY_FIGURES;

/** Resolves the tier in force at `at` (defaults to now). Falls back to the last tier if none match. */
export function getTierAt(figure: RegulatoryFigure, at: Date = new Date()): FigureTier {
  const iso = at.toISOString().slice(0, 10);
  const applicable = figure.tiers.filter(
    t => t.validFrom <= iso && (!t.validUntil || iso < t.validUntil)
  );
  if (applicable.length === 0) return figure.tiers[figure.tiers.length - 1];
  // Most recent validFrom wins if windows ever overlap.
  return applicable.reduce((latest, t) => (t.validFrom > latest.validFrom ? t : latest));
}

/** The tier that was in force immediately before the current one, if any (used for "was X, now Y" copy). */
export function getPreviousTier(figure: RegulatoryFigure, at: Date = new Date()): FigureTier | undefined {
  const current = getTierAt(figure, at);
  const earlier = figure.tiers.filter(t => t.validFrom < current.validFrom);
  if (earlier.length === 0) return undefined;
  return earlier.reduce((latest, t) => (t.validFrom > latest.validFrom ? t : latest));
}

/** The tier scheduled to take over once the current one ends, if any (used for "X now, Y from <date>" copy). */
export function getNextTier(figure: RegulatoryFigure, at: Date = new Date()): FigureTier | undefined {
  const current = getTierAt(figure, at);
  if (!current.validUntil) return undefined;
  return figure.tiers.find(t => t.validFrom === current.validUntil);
}

/** Formats a tier's value the French way: comma decimals, no trailing zeros unless the source has cents. */
export function formatTierValue(tier: FigureTier): string {
  const hasFraction = tier.value % 1 !== 0;
  const number = tier.value.toLocaleString('fr-FR', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${number} ${tier.unit}`;
}

/**
 * Parses a YYYY-MM-DD string as a local date (avoids the UTC-midnight-shifts-a-day-back
 * bug from `new Date(iso)`) and formats it the French way, with the "1er" ordinal for
 * the first of the month (`Intl`'s 'numeric' day doesn't do this on its own).
 */
export function formatIsoDateFr(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const dayLabel = d === 1 ? '1er' : String(d);
  const monthYear = date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return `${dayLabel} ${monthYear}`;
}

/**
 * Builds a short French parenthetical describing the adjacent tier relative to `at`:
 * "877,50 €/mois à partir du 1er août 2026" while the old tier is still active, or
 * "615 €/mois avant le 1er août 2026" once the new one has kicked in.
 * Returns '' when there is no adjacent tier (single-tier figures).
 */
export function describeAdjacentTier(figure: RegulatoryFigure, at: Date = new Date()): string {
  const next = getNextTier(figure, at);
  if (next) return `${formatTierValue(next)} à partir du ${formatIsoDateFr(next.validFrom)}`;

  const current = getTierAt(figure, at);
  const prev = getPreviousTier(figure, at);
  if (prev) return `${formatTierValue(prev)} avant le ${formatIsoDateFr(current.validFrom)}`;

  return '';
}

// ── Chiffres en attente de vérification ─────────────────────────────────────
// Les sources se contredisent : on ne tranche PAS. Tant qu'un chiffre est ici,
// les pages et l'app affichent « à vérifier » au lieu d'un montant, avec les
// candidats et leurs sources. Une fois confirmé par l'équipe, le déplacer dans
// REGULATORY_FIGURES ci-dessus avec sa source officielle.

export interface PendingFigure {
  id: string;
  label: string;
  /** Valeurs trouvées, chacune avec l'endroit où on l'a vue. */
  candidates: { value: number; unit: string; seenIn: string }[];
  /** Source officielle à consulter pour trancher. */
  checkAt: string;
}

// Vide au 01/12/2026 : les trois chiffres en attente (TCF Maroc, frais Campus France Maroc et Tunisie)
// ont été confirmés sur les sources officielles et déplacés dans REGULATORY_FIGURES.
export const PENDING_FIGURES: Record<string, PendingFigure> = {
  fraisCefSenegal: {
    id: 'frais-cef-senegal',
    label: 'Frais de dossier de la procédure Campus France (Études en France) au Sénégal',
    candidates: [{ value: 85000, unit: 'XOF', seenIn: 'senegal.campusfrance.org, FAQ mise à jour le 30/09/2025, relevée le 02/12/2026 (« 85 000 Fcfa », non rattaché explicitement à la campagne 2027)' }],
    checkAt: 'https://www.senegal.campusfrance.org/les-questions-frequemment-posees',
  },
  fraisCefAlgerie: {
    id: 'frais-cef-algerie',
    label: 'Frais de dossier de la procédure Campus France (Études en France) en Algérie',
    candidates: [{ value: 20000, unit: 'DZD', seenIn: 'algerie.campusfrance.org, page de paiement mise à jour le 27/07/2025 (montant non confirmé pour la campagne 2027)' }],
    checkAt: 'https://www.algerie.campusfrance.org/action-3-je-paie-mes-frais-de-dossier',
  },
};
