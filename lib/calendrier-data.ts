import { CAMPAIGN_2027, formatDateFr, getCountryCampaign } from '@/lib/data/campus-france-calendar';

const SITE = 'https://dalili.study';

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export type Urgence = 'rouge' | 'orange' | 'vert';

export interface CalendrierStep {
  mois:       string;
  action:     string;
  description: string;
  urgence:    Urgence;
  isArrivee?: boolean;
  lien?:      { label: string; url: string };
}

export interface PaysInfo {
  label:   string;
  emoji:   string;
  flag:    string;
  cfLink:  string;
  visaLink: string;
  paysLink: string;
  tcfRequired: boolean;
}

export const PAYS_INFO: Record<string, PaysInfo> = {
  maroc: {
    label: 'Maroc', emoji: '🇲🇦', flag: 'MA',
    cfLink:   `${SITE}/blog/campusfrance-maroc-guide-complet`,
    visaLink: `${SITE}/blog/visa-etudiant-france-maroc-2026`,
    paysLink: `${SITE}/pays/etudier-en-france-depuis-le-maroc`,
    tcfRequired: true,
  },
  algerie: {
    label: 'Algérie', emoji: '🇩🇿', flag: 'DZ',
    cfLink:   `${SITE}/blog/campusfrance-algerie-guide-entretien-2026`,
    visaLink: `${SITE}/blog/visa-etudiant-france-algerie-2026`,
    paysLink: `${SITE}/pays/etudier-en-france-depuis-algerie`,
    tcfRequired: true,
  },
  tunisie: {
    label: 'Tunisie', emoji: '🇹🇳', flag: 'TN',
    cfLink:   `${SITE}/blog/campusfrance-tunisie-guide-complet-2026`,
    visaLink: `${SITE}/blog/visa-etudiant-france-tunisie-2026`,
    paysLink: `${SITE}/pays/etudier-en-france-depuis-tunisie`,
    tcfRequired: true,
  },
  senegal: {
    label: 'Sénégal', emoji: '🇸🇳', flag: 'SN',
    cfLink:   `${SITE}/blog/campusfrance-senegal-guide-inscription-dakar`,
    visaLink: `${SITE}/blog/visa-etudiant-france-senegal-2026`,
    paysLink: `${SITE}/pays/etudier-en-france-depuis-senegal`,
    tcfRequired: false,
  },
  'cote-ivoire': {
    label: "Côte d'Ivoire", emoji: '🇨🇮', flag: 'CI',
    cfLink:   `${SITE}/pays/etudier-en-france-depuis-cote-ivoire`,
    visaLink: `${SITE}/pays/etudier-en-france-depuis-cote-ivoire`,
    paysLink: `${SITE}/pays/etudier-en-france-depuis-cote-ivoire`,
    tcfRequired: false,
  },
  cameroun: {
    label: 'Cameroun', emoji: '🇨🇲', flag: 'CM',
    cfLink:   `${SITE}/pays/etudier-en-france-depuis-cameroun`,
    visaLink: `${SITE}/pays/etudier-en-france-depuis-cameroun`,
    paysLink: `${SITE}/pays/etudier-en-france-depuis-cameroun`,
    tcfRequired: false,
  },
  liban: {
    label: 'Liban', emoji: '🇱🇧', flag: 'LB',
    cfLink:   `${SITE}/blog/campus-france-liban-procedure-2026`,
    visaLink: `${SITE}/blog/visa-etudiant-france-liban-2026`,
    paysLink: `${SITE}/blog/etudier-en-france-depuis-liban-guide-2026`,
    // À confirmer par l'équipe (comme pour le Sénégal) : le TCF est-il exigé par défaut ?
    tcfRequired: false,
  },
  autre: {
    label: 'Autre pays', emoji: '🌍', flag: '',
    cfLink:   `${SITE}/blog`,
    visaLink: `${SITE}/blog`,
    paysLink: `${SITE}/blog`,
    tcfRequired: false,
  },
};

// Rentrées proposées. Septembre 2026 est passée et la campagne Études en France de janvier 2027
// est close : seules les rentrées encore atteignables sont proposées.
export const RENTREES: Record<string, { label: string; month: number; year: number }> = {
  'septembre-2027': { label: 'Septembre 2027', month: 8, year: 2027 },
  'septembre-2028': { label: 'Septembre 2028', month: 8, year: 2028 },
};

function monthLabel(base: { month: number; year: number }, offset: number): string {
  let m = base.month + offset;
  let y = base.year;
  while (m < 0)  { m += 12; y--; }
  while (m >= 12){ m -= 12; y++; }
  return `${MONTHS_FR[m]} ${y}`;
}

export function genererCalendrier(pays: string, rentree: string): CalendrierStep[] {
  const info   = PAYS_INFO[pays] ?? PAYS_INFO.autre;
  const target = RENTREES[rentree];
  if (!target) return [];

  const ml = (offset: number) => monthLabel(target, offset);

  const COMMUN_POST: CalendrierStep[] = [
    {
      mois: ml(0),
      action: 'Valider le visa OFII',
      description: "Sur ANEF (administration-etrangers-en-france.interieur.gouv.fr). Cette validation est OBLIGATOIRE dans les 3 mois suivant ton arrivée en France.",
      urgence: 'rouge',
      isArrivee: true,
      lien: { label: 'Guide OFII validation visa', url: `${SITE}/blog/ofii-validation-visa-etudiant-france-guide` },
    },
    {
      mois: ml(0),
      action: "S'inscrire à l'Assurance Maladie",
      description: "Sur ameli.fr dès ton arrivée. Délai pour obtenir ton numéro de sécurité sociale : 2 à 4 mois. Ne tarde pas.",
      urgence: 'rouge',
      lien: { label: 'Guide sécurité sociale étudiant', url: `${SITE}/blog/securite-sociale-complementaire-sante-solidaire-etudiant-etranger` },
    },
    {
      mois: ml(1),
      action: 'Vérifier ton éligibilité CAF, puis demander si concerné',
      description: "Depuis le 1er juillet 2026, l'APL n'est plus automatique hors UE/EEE/Suisse (boursier critères sociaux, apprenti, pro. ou salarié requis). Si éligible, demande sur caf.fr dès le premier jour dans ton logement — non rétroactif au-delà du dépôt.",
      urgence: 'orange',
      lien: { label: 'Réforme APL 2026 — qui est concerné', url: `${SITE}/blog/reforme-apl-etudiant-etranger-2026` },
    },
    {
      mois: ml(2),
      action: 'Ouvrir un compte bancaire français',
      description: "BNP, Société Générale ou Boursobank. Indispensable pour payer ton loyer et recevoir ton salaire ou la CAF si tu y as droit.",
      urgence: 'vert',
      lien: { label: 'Guide compte bancaire étudiant', url: `${SITE}/blog/ouvrir-compte-bancaire-etudiant-etranger-2026` },
    },
    {
      mois: ml(3),
      action: 'Choisir un médecin traitant',
      description: "Sur Doctolib.fr. Obligatoire pour être remboursé à 70 % par la Sécurité Sociale. Un médecin proche de ton logement est idéal.",
      urgence: 'vert',
      lien: { label: 'Guide médecin traitant', url: `${SITE}/blog/medecin-traitant-france-etudiant-etranger` },
    },
  ];

  const COMMUN_PRE_END: CalendrierStep[] = [
    {
      mois: ml(-4),
      action: 'Demander un logement CROUS',
      description: "Les étudiants internationaux ne passent en général pas par le dossier social étudiant. Demande une chambre dès l'ouverture à tous sur trouverunlogement.lescrous.fr (le 7 juillet en 2026). Cherche aussi dans le privé.",
      urgence: 'rouge',
      lien: { label: 'Guide logement CROUS', url: `${SITE}/blog/logement-crous-etudiant-etranger-demande` },
    },
    {
      mois: ml(-3),
      action: 'Obtenir le visa + ouvrir un compte bancaire en ligne',
      description: "Ouvre Revolut ou Wise avant de partir — tu en auras besoin dès l'arrivée à l'aéroport pour tes premières dépenses.",
      urgence: 'orange',
      lien: { label: 'Guide compte bancaire', url: `${SITE}/blog/ouvrir-compte-bancaire-etudiant-etranger-2026` },
    },
    {
      mois: ml(-2),
      action: 'Préparer les documents d\'arrivée',
      description: "Rassemble : passeport, visa, lettre d'admission, justificatif de logement et assurance santé pour les 3 premiers mois.",
      urgence: 'orange',
      lien: { label: 'Checklist PDF DALILI', url: `${SITE}/checklist` },
    },
    {
      mois: ml(-1),
      action: 'Trouver un logement définitif',
      description: "Si le CROUS est refusé, cherche une colocation ou une résidence privée. Pense à VISALE pour obtenir un garant gratuitement.",
      urgence: 'vert',
      lien: { label: 'Guide garant logement VISALE', url: `${SITE}/blog/garant-logement-etudiant-etranger-france` },
    },
  ];

  // ── Procédure « Études en France » : dates officielles ───────────────────────────────
  // Rentrée de septembre Y : campagne d'octobre Y-1 à mai Y. Pour septembre 2027, dates relevées
  // pays par pays (lib/data/campus-france-calendar.ts) ; sinon règle nationale, signalée comme
  // indicative. (L'ancienne version plaçait l'ouverture du dossier 6 mois avant la rentrée,
  // soit en mars, après toutes les dates limites.)
  const campaign = target.month === 8 && target.year === 2027 ? getCountryCampaign(pays) : undefined;
  const exact = Boolean(campaign?.published);
  const yearShift = target.year - 2027;
  const shift = (iso: string) => {
    const [y, m, d] = iso.split('-');
    return `${Number(y) + yearShift}-${m}-${d}`;
  };
  const monthOf = (iso: string) => {
    const [y, m] = iso.split('-').map(Number);
    return `${MONTHS_FR[m - 1]} ${y}`;
  };
  // Campagne en cours : dates nationales prolongées ; campagnes suivantes : dates habituelles.
  const N = yearShift === 0 ? CAMPAIGN_2027.national : CAMPAIGN_2027.national.usual;
  const answer = (exact && campaign?.institutionsAnswer) || shift(N.institutionsAnswer);
  const choice = (exact && campaign?.studentChoice) || shift(N.studentChoice);
  const indicatif = exact ? '' : ' (date indicative : vérifie le calendrier officiel du bureau Campus France de ton pays, publié chaque année vers septembre)';
  const source = exact && campaign ? ` Source : ${campaign.sources[0].label}, relevé le ${formatDateFr(CAMPAIGN_2027.verifiedAt)}.` : '';
  const dap = exact && campaign?.dapDeadline ? campaign.dapDeadline : shift(N.dapDeadline);
  const other = exact ? campaign?.otherDeadline : undefined;
  const interview = exact ? campaign?.interview : undefined;
  const interviewNote = exact ? campaign?.notes?.find(n => n.startsWith('Entretien')) : undefined;
  const calendrierLien = { label: 'Dates limites Campus France par pays', url: `${SITE}/blog/campus-france-calendrier-2026-2027` };

  const ETUDES_EN_FRANCE: CalendrierStep[] = [
    ...(info.tcfRequired ? [{
      mois: monthOf(shift('2026-09-01')),
      action: 'Passer un test de français (TCF ou DELF)',
      description: "Le résultat doit être disponible avant de soumettre ton dossier Campus France. Le niveau exigé dépend des formations visées : vérifie-le sur chaque fiche de formation.",
      urgence: 'orange' as Urgence,
      lien: { label: 'Préparer le TCF', url: `${SITE}/blog/comment-preparer-tcf-30-jours-etudiant-maroc` },
    }] : []),
    {
      mois: monthOf(shift(CAMPAIGN_2027.opening)),
      action: 'Créer ton dossier Études en France',
      description: `La plateforme Études en France ouvre le ${formatDateFr(shift(CAMPAIGN_2027.opening))}. Crée ton compte sur le site Campus France de ton pays, saisis ton parcours et tes choix de formations, et prépare ton projet d'études.`,
      urgence: 'orange',
      lien: { label: `Guide Campus France — ${info.label}`, url: info.cfLink },
    },
    {
      mois: monthOf(dap),
      action: 'Soumettre ton dossier — Licence 1 (DAP)',
      description: `Date limite : ${formatDateFr(dap)}${exact && campaign?.dapNote ? ` (${campaign.dapNote})` : ''}${indicatif}.${source}`,
      urgence: 'rouge',
      lien: calendrierLien,
    },
    ...(other ? [{
      mois: monthOf(other),
      action: 'Soumettre ton dossier — L2, L3, Master, écoles',
      description: `Date limite : ${formatDateFr(other)}${campaign?.otherNote ? ` (${campaign.otherNote})` : ''}.${campaign ? ` Source : ${campaign.sources[campaign.otherSourceIndex ?? 0].label}, relevé le ${formatDateFr(CAMPAIGN_2027.verifiedAt)}.` : ''}`,
      urgence: 'rouge' as Urgence,
      lien: calendrierLien,
    }] : []),
    {
      mois: interview ? monthOf(interview) : `Décembre ${target.year - 1} à mars ${target.year}`,
      action: "Passer l'entretien Campus France",
      description: interview
        ? `Au plus tard le ${formatDateFr(interview)}. Au-delà, la candidature est considérée comme irrecevable.`
        : `${interviewNote ?? "Campus France te convoque après la soumission du dossier : réponds vite à la convocation."}${indicatif}`,
      urgence: 'orange',
      lien: { label: 'Préparer l’entretien Campus France', url: info.cfLink },
    },
    {
      mois: monthOf(answer),
      action: 'Recevoir les réponses des établissements',
      description: `Les établissements répondent au plus tard le ${formatDateFr(answer)}.`,
      urgence: 'vert',
    },
    {
      mois: monthOf(choice),
      action: 'Confirmer ton choix définitif',
      description: `Au plus tard le ${formatDateFr(choice)} sur la plateforme. Sans réponse à cette date, la place est considérée comme refusée.`,
      urgence: 'rouge',
      lien: calendrierLien,
    },
  ];

  // Dans l'ordre du calendrier. Une période (« Décembre 2026 à mars 2027 ») compte pour son dernier mois.
  const rank = (step: CalendrierStep) => {
    const [month, year] = step.mois.split(' ').slice(-2);
    return Number(year) * 12 + MONTHS_FR.findIndex((name) => name.toLowerCase() === month.toLowerCase());
  };
  return [...ETUDES_EN_FRANCE, ...COMMUN_PRE_END, ...COMMUN_POST].sort((a, b) => rank(a) - rank(b));
}
