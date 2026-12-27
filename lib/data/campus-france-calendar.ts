// Calendrier officiel de la procédure « Études en France » (Campus France), rentrée de septembre 2027.
// SOURCE UNIQUE : les données sont dans campus-france-calendar.json (lu aussi par
// scripts/generate-embeddings.mjs, qui ne peut pas importer de TypeScript) ; ce module les type.
// Elles alimentent l'article calendrier, les encadrés des guides pays, l'outil /calendrier, le parcours
// de l'app (journey.json › campus-france › official) et la base de connaissances de l'assistant.
//
// Règles (cf. CLAUDE.md, « Sources de vérité ») :
//  - chaque date provient de la page officielle citée dans `sources`, relevée le `verifiedAt` ;
//  - une date absente de la page officielle du pays n'est PAS inventée : on affiche la règle
//    nationale ou « non publié » (`published: false`) ;
//  - à revérifier à chaque mise à jour des pages Campus France (les reports sont fréquents :
//    en décembre 2026, le Maroc, l'Algérie, la Tunisie, le Liban et le ministère ont prolongé) ;
//  - quand le ministère et un bureau pays affichent des dates différentes, la date du bureau reste
//    celle du pays et l'écart est signalé dans `notes` ;
//  - les dates reprises EN TEXTE (FAQ et introduction de content/blog/campus-france-calendrier-2026-2027.mdx,
//    FAQ de app/calendrier/page.tsx, guides pays) doivent être mises à jour en même temps que le JSON ;
//  - après modification : `npm run contract:check` (aucune étape du parcours après une date limite)
//    puis resynchroniser l'assistant (`npm run generate-embeddings -- --dry-run`).

import data from './campus-france-calendar.json';

export interface OfficialSource {
  url: string;
  label: string;
  /** Date de mise à jour affichée par la page officielle, si elle en affiche une (ISO). */
  pageUpdated?: string;
}

/** Frais de dossier et façon de les payer, d'après la page officielle du bureau (`source`). */
export interface CampaignPayment {
  amount: string;
  /** Ce que couvre le montant, ou la réserve à signaler (page ancienne, campagne non précisée). */
  detail?: string;
  how: string;
  when: string;
  /** Dernier jour pour payer, si le bureau en publie un (ISO). */
  payBy?: string;
  payByNote?: string;
  /** Absent : la page officielle ne dit rien du remboursement. */
  refund?: string;
  source: OfficialSource;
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
  /** Entretien Campus France : date limite (ISO). */
  interview?: string;
  /** Réponse des établissements, si le bureau du pays affiche une date différente de la règle nationale (ISO). */
  institutionsAnswer?: string;
  /** Choix définitif du candidat, si le bureau du pays affiche une date différente de la règle nationale (ISO). */
  studentChoice?: string;
  /** Frais de dossier tels qu'affichés par la page officielle. */
  fee?: string;
  payment?: CampaignPayment;
  /** Particularités utiles (texte court, factuel). */
  notes?: string[];
  sources: OfficialSource[];
}

export interface NationalDates {
  dapDeadline: string;
  institutionsAnswer: string;
  studentChoice: string;
}

export interface Campaign {
  rentreeLabel: string;
  academicYear: string;
  verifiedAt: string;
  /** Relevé des frais et moyens de paiement (`countries[].payment`), distinct de celui des dates. */
  paymentsVerifiedAt: string;
  /** Ouverture de la plateforme Études en France (identique dans tous les pays relevés). */
  opening: string;
  /**
   * Arrivées en France couvertes par cette campagne dans le parcours de l'app : pour toute date
   * d'arrivée de cette fenêtre, les étapes avant candidature (journey.ts, `offsetDays`) tombent après
   * l'ouverture et avant la date limite officielle la plus précoce. Hors fenêtre : dates indicatives.
   */
  arrivalWindow: { from: string; to: string };
  /**
   * Dates nationales de la campagne (ministère de l'Enseignement supérieur). `usual` : dates fixées
   * avant prolongation, seules valables pour estimer une campagne future.
   */
  national: NationalDates & { usual: NationalDates; source: OfficialSource };
  countries: CountryCampaign[];
}

export const CAMPAIGN_2027: Campaign = data;

export function getCountryCampaign(key: string): CountryCampaign | undefined {
  return CAMPAIGN_2027.countries.find((c) => c.key === key);
}

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « 15 décembre 2026 » (sans dépendre du fuseau horaire du serveur). */
export function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d === 1 ? '1er' : d} ${MONTHS[m - 1]} ${y}`;
}
