// Calendrier officiel de la procédure « Études en France » (Campus France), rentrée de septembre 2027.
// SOURCE UNIQUE pour l'article calendrier, les encadrés des guides pays et l'outil /calendrier.
//
// Règles (cf. CLAUDE.md, « Sources de vérité ») :
//  - chaque date provient de la page officielle citée dans `source`, relevée le `verifiedAt` ;
//  - une date absente de la page officielle du pays n'est PAS inventée : on affiche la règle
//    nationale (champ `national: true`) ou « non publié » ;
//  - à revérifier à chaque mise à jour des pages Campus France (les reports sont fréquents :
//    l'Algérie a reporté sa date hors DAP au 22/12/2026 le 10/11/2026).
//  - les dates reprises EN TEXTE (FAQ et introduction de content/blog/campus-france-calendrier-2026-2027.mdx,
//    FAQ de app/calendrier/page.tsx) doivent être mises à jour en même temps que ce fichier.

export interface OfficialSource {
  url: string;
  label: string;
  /** Date de mise à jour affichée par la page officielle, si elle en affiche une (ISO). */
  pageUpdated?: string;
}

export interface CountryCampaign {
  /** Clé de PAYS_INFO / CLUSTER_MAP. */
  key: string;
  label: string;
  /** false : le bureau Campus France du pays n'a pas encore publié son calendrier 2027. */
  published: boolean;
  /** Date limite de dépôt en Licence 1 / DAP (ISO). */
  dapDeadline?: string;
  dapNote?: string;
  /** Date limite des autres niveaux (L2, L3, Master, écoles) — hors DAP (ISO). */
  otherDeadline?: string;
  otherNote?: string;
  /** Index dans `sources` de la page qui donne `otherDeadline` (par défaut 0). */
  otherSourceIndex?: number;
  /** Entretien Campus France. */
  interview?: string;
  /** Frais de dossier tels qu'affichés par la page officielle. */
  fee?: string;
  /** Particularités utiles (texte court, factuel). */
  notes?: string[];
  sources: OfficialSource[];
}

export const CAMPAIGN_2027 = {
  rentreeLabel: 'rentrée de septembre 2027',
  academicYear: '2027-2028',
  verifiedAt: '2026-11-30',
  /** Ouverture de la plateforme Études en France (identique dans tous les pays relevés). */
  opening: '2026-10-01',
  /** Règles nationales (campusfrance.org, mise à jour du 28/09/2026). */
  national: {
    dapDeadline: '2026-12-15',
    institutionsAnswer: '2027-04-30',
    studentChoice: '2027-05-31',
    source: {
      url: 'https://www.campusfrance.org/fr/procedure-etudes-en-france',
      label: 'Campus France — procédure « Études en France »',
      pageUpdated: '2026-09-28',
    } satisfies OfficialSource,
  },
  countries: [
    {
      key: 'maroc',
      label: 'Maroc',
      published: true,
      dapDeadline: '2026-12-15',
      dapNote: 'à 23h59, heure marocaine ; Licence 1, PASS/L.AS, ENSA (DAP jaune) et 1re année de BUT',
      otherDeadline: '2026-12-15',
      otherNote: 'même fenêtre pour les formations connectées (L2, L3, Master, Polytech, certaines écoles)',
      notes: ["Les formations hors plateforme (BTS, CPGE, concours) : procédure pré-consulaire au plus tard un mois avant le départ."],
      sources: [
        { url: 'https://www.maroc.campusfrance.org/calendrier-de-la-procedure-de-candidature-20262027', label: 'Campus France Maroc — calendrier de candidature', pageUpdated: '2026-11-12' },
        { url: 'https://www.maroc.campusfrance.org/vous-avez-un-dossier-de-candidature-sur-etudes-en-france-depuis-102026', label: 'Campus France Maroc — choix définitif avant le 31 mai 2027' },
      ],
    },
    {
      key: 'algerie',
      label: 'Algérie',
      published: true,
      dapDeadline: '2026-12-15',
      dapNote: 'Licence 1 (DAP blanche) et écoles d’architecture (DAP jaune)',
      otherDeadline: '2026-12-22',
      otherNote: 'date reportée (annonce du 10/11/2026) : L2, L3, licence pro, Master, BUT, écoles de commerce et d’ingénieurs',
      interview: '2027-03-15',
      notes: ['Paiement en ligne des frais dans les 48 heures suivant la soumission du dossier.'],
      sources: [
        { url: 'https://www.algerie.campusfrance.org/campagne-etudes-en-france-2027', label: 'Campus France Algérie — campagne Études en France 2027', pageUpdated: '2026-11-09' },
        { url: 'https://www.algerie.campusfrance.org/le-calendrier-de-la-procedure', label: 'Campus France Algérie — calendrier de la procédure' },
      ],
    },
    {
      key: 'tunisie',
      label: 'Tunisie',
      published: true,
      dapDeadline: '2026-12-11',
      dapNote: 'Licence 1 (DAP blanche) ; si tu candidates aussi hors DAP, tout ton dossier doit être déposé avant le 11 décembre',
      otherDeadline: '2026-12-18',
      otherNote: 'Master, mastère (hors DAP)',
      otherSourceIndex: 1,
      interview: '2027-03-15',
      fee: '400 TND',
      sources: [
        { url: 'https://www.tunisie.campusfrance.org/licence-1-dap-blanche-0', label: 'Campus France Tunisie — Licence 1 (DAP blanche)' },
        { url: 'https://www.tunisie.campusfrance.org/masters-masteres', label: 'Campus France Tunisie — Masters, mastères' },
        { url: 'https://www.tunisie.campusfrance.org/calendrier-des-procedures-20262027-documentation-campus-france', label: 'Campus France Tunisie — calendrier des procédures (rentrée septembre 2027)' },
      ],
    },
    {
      key: 'senegal',
      label: 'Sénégal',
      published: true,
      dapDeadline: '2026-12-15',
      dapNote: 'toutes les formations connectées à la plateforme ; frais à payer jusqu’au 19/12/2026',
      otherDeadline: '2026-12-15',
      otherNote: 'formations connectées ; formations non connectées : dépôt avec la lettre d’admission du 1er avril au 15 juillet 2027',
      notes: [
        'Entretien : à réserver dans les 7 jours suivant le courriel d’autorisation.',
        'Campagne visa : du 15 mai au 27 août 2027.',
      ],
      sources: [
        { url: 'https://www.senegal.campusfrance.org/calendrier-de-la-procedure-rentree-2027-2028', label: 'Campus France Sénégal — calendrier rentrée 2027-2028', pageUpdated: '2026-10-01' },
      ],
    },
    {
      key: 'cameroun',
      label: 'Cameroun',
      published: true,
      dapDeadline: '2026-12-15',
      dapNote: 'Licence 1 et écoles d’architecture',
      otherDeadline: '2027-02-01',
      otherNote: 'HDAP : L2, L3, BUT, licence pro, Master, diplôme d’ingénieur',
      interview: '2027-03-01',
      notes: [
        'Entretien pédagogique entre le 12/10/2026 et le 01/03/2027.',
        'Frais de procédure à régler auprès de TLS entre le 05/10/2026 et le 16/02/2027.',
      ],
      sources: [
        { url: 'https://www.cameroun.campusfrance.org/fr/calendriers-de-la-campagne-de-candidature-2027-2028', label: 'Campus France Cameroun — calendriers 2027-2028' },
      ],
    },
    {
      key: 'liban',
      label: 'Liban',
      published: true,
      dapDeadline: '2026-12-15',
      dapNote: 'Licence 1 et écoles d’architecture',
      otherDeadline: '2027-01-31',
      otherNote: 'BUT, L2, L3, Master 1 et 2, écoles d’ingénieurs, de commerce et d’art connectées',
      fee: '320 €',
      sources: [
        { url: 'https://www.liban.campusfrance.org/les-procedures-pour-s-inscrire-en-france', label: 'Campus France Liban — procédures', pageUpdated: '2026-09-30' },
      ],
    },
    {
      key: 'cote-ivoire',
      label: "Côte d'Ivoire",
      published: false,
      notes: ['Calendrier de la campagne 2027 non publié par Campus France Côte d’Ivoire au 30/11/2026 : surveille la page officielle.'],
      sources: [
        { url: 'https://www.ivoire.campusfrance.org/procedure-etudes-en-france', label: 'Campus France Côte d’Ivoire — procédure Études en France' },
      ],
    },
  ] satisfies CountryCampaign[],
} as const;

export function getCountryCampaign(key: string): CountryCampaign | undefined {
  return (CAMPAIGN_2027.countries as readonly CountryCampaign[]).find((c) => c.key === key);
}

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « 15 décembre 2026 » (sans dépendre du fuseau horaire du serveur). */
export function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d === 1 ? '1er' : d} ${MONTHS[m - 1]} ${y}`;
}
