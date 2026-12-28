import { REGULATORY_FIGURES, formatTierValue, getTierAt } from './regulatory-figures';

/**
 * Checklist d'arrivée : seule source de la page /checklist et de son PDF (lib/ChecklistPDF.tsx).
 * Relire chaque ligne à la source avant de changer CHECKLIST_VERIFIED_AT.
 *
 * Sources relues le 28/12/2026 (service-public.gouv.fr sauf mention contraire) :
 * - validation du visa, taxe, renouvellement : F2231 ; passeport : F16162 ; APL : F12006 ;
 *   C2S : F10027 ; médecin traitant : F163
 * - CVEC : cvec.etudiant.gouv.fr ; Sécurité sociale : maroc.campusfrance.org/je-m-inscris-a-la-securite-sociale
 * - assurance à l'arrivée : france-visas.gouv.fr/en/votre-arrivee-en-france ; train : sncf-connect.com
 */
export const CHECKLIST_VERIFIED_AT = '2026-12-28';

export interface ChecklistItem {
  text: string;
  note?: string;
  urgent?: boolean;
}

export interface ChecklistSection {
  label: string;
  items: ChecklistItem[];
}

export interface ChecklistPhase {
  title: string;
  subtitle: string;
  tip: { lead: string; text: string };
  sections: ChecklistSection[];
}

const taxe = formatTierValue(getTierAt(REGULATORY_FIGURES.taxeValidationVlsTs));
const cvec = formatTierValue(getTierAt(REGULATORY_FIGURES.cvec));
const c2s = formatTierValue(getTierAt(REGULATORY_FIGURES.plafondC2sGratuite)).replace('/an', ' par an');
const ressources = getTierAt(REGULATORY_FIGURES.compteBloqueMensuel);
const troisMois = formatTierValue({ ...ressources, value: ressources.value * 3, unit: '€' });

export const CHECKLIST_PHASES: ChecklistPhase[] = [
  {
    title: 'Avant le départ',
    subtitle: 'À compléter avant de quitter ton pays',
    tip: {
      lead: 'Conseil clé :',
      text: 'commence par la date limite Campus France de ton pays. Elle tombe plusieurs mois avant la rentrée. Vérifie-la sur dalili.study/calendrier.',
    },
    sections: [
      {
        label: 'Campus France et visa',
        items: [
          { text: 'Dossier Campus France envoyé et entretien passé', note: 'Si ton pays suit la procédure Études en France' },
          { text: 'Avis de Campus France reçu' },
          { text: "Lettre d'admission officielle de l'établissement reçue" },
          { text: 'Visa étudiant (VLS-TS) obtenu', note: "À valider en ligne dans les 3 mois après ton arrivée", urgent: true },
        ],
      },
      {
        label: 'Documents officiels',
        items: [
          { text: 'Passeport valable au moins 3 mois après la fin du visa', note: 'Délivré depuis moins de 10 ans, avec 2 pages vierges' },
          { text: 'Acte de naissance et diplômes traduits en français', note: 'Garde les originaux avec toi, pas en soute' },
          { text: "Attestation d'assurance prête pour l'arrivée", note: 'Frais médicaux, hôpital et rapatriement. Vérifie la liste de ton pays sur France-Visas' },
          { text: "Photos d'identité récentes" },
        ],
      },
      {
        label: 'Logement et argent',
        items: [
          { text: 'Logement réservé, au moins pour les premières semaines', note: "Ne verse rien avant d'avoir vérifié le logement et le contrat" },
          { text: 'Moyen de paiement utilisable en France', note: 'Carte internationale ou compte en ligne : compare les frais' },
          { text: "Billet d'avion acheté", note: "Attends d'avoir le visa" },
          { text: `Budget des 3 premiers mois prêt : ${troisMois} au moins`, note: `3 fois le minimum exigé pour le visa (${formatTierValue(ressources)}). Ajoute le dépôt de garantie` },
        ],
      },
    ],
  },
  {
    title: "À l'arrivée en France",
    subtitle: 'À faire dès les premières semaines',
    tip: {
      lead: 'Urgent :',
      text: "valide ton visa en ligne dans les 3 mois. Sans cette validation, tu n'es plus en séjour régulier.",
    },
    sections: [
      {
        label: 'Priorités de la semaine 1',
        items: [
          { text: `Visa validé en ligne et taxe de ${taxe} payée`, note: 'administration-etrangers-en-france.interieur.gouv.fr, dans les 3 mois', urgent: true },
          { text: `CVEC obtenue (${cvec}, ou exonération)`, note: "Sur cvec.etudiant.gouv.fr, avant l'inscription : l'université demande l'attestation", urgent: true },
          { text: "Inscription définitive à l'université", note: "Prépare lettre d'admission, passeport, photos et attestation CVEC" },
          { text: "Inscription à la Sécurité sociale", note: 'Sur etudiant-etranger.ameli.fr, dès que tu es inscrit dans ton établissement', urgent: true },
        ],
      },
      {
        label: 'Banque et aide au logement',
        items: [
          { text: 'Compte bancaire français ouvert', note: 'Son RIB sert pour la Sécurité sociale, la CAF et un salaire' },
          { text: 'Aide au logement demandée sur caf.fr, si tu y as droit', note: "Hors UE, EEE et Suisse : seulement si tu as une bourse sur critères sociaux, un emploi ou un contrat d'alternance" },
        ],
      },
      {
        label: 'Vie quotidienne',
        items: [
          { text: 'Médecin traitant choisi et déclaré', note: 'Sans lui, tu es moins bien remboursé' },
          { text: 'Abonnement de transport de ta ville', note: 'Demande le tarif étudiant ou jeune' },
          { text: 'Forfait mobile et internet' },
          { text: 'Carte Avantage Jeune, si tu prends souvent le train', note: '49 € par an, 30 % de réduction sur les TGV INOUI et Intercités, de 12 à 27 ans' },
          { text: 'Inscription à la bibliothèque universitaire' },
        ],
      },
    ],
  },
  {
    title: 'Dans les 3 premiers mois',
    subtitle: 'À terminer avant la fin du premier trimestre',
    tip: {
      lead: 'Tu y es presque.',
      text: "Garde une copie de chaque document et de chaque confirmation. On te les redemandera pour renouveler ton titre de séjour.",
    },
    sections: [
      {
        label: 'Santé',
        items: [
          { text: 'Numéro de sécurité sociale définitif reçu', note: 'Le délai varie. En attendant, ton attestation provisoire ouvre tes droits' },
          { text: 'Carte Vitale commandée', note: 'Possible avec le numéro définitif, depuis ton compte ameli' },
          { text: 'Complémentaire santé solidaire demandée', note: `Gratuite si tes ressources ne dépassent pas ${c2s} pour une personne seule. Sinon, compare les mutuelles` },
        ],
      },
      {
        label: 'Argent',
        items: [
          { text: 'Réponse de la CAF vérifiée sur caf.fr, si tu as fait une demande' },
          { text: 'RIB transmis à tous les organismes', note: 'Sécurité sociale, CAF, bourse, employeur' },
        ],
      },
      {
        label: 'Séjour',
        items: [
          { text: 'Date de renouvellement du titre de séjour notée', note: 'Demande à faire entre 4 et 2 mois avant la fin de ton visa', urgent: true },
          { text: "Convocation de l'OFII honorée, si tu en reçois une", note: 'Garde le document remis après le rendez-vous' },
        ],
      },
      {
        label: 'Vie étudiante',
        items: [
          { text: 'Associations du campus et de ton pays contactées', note: 'Pour poser tes questions à des étudiants déjà sur place' },
          { text: 'Dates des examens et règles de présence notées', note: "Ton assiduité et tes résultats comptent pour renouveler ton titre de séjour" },
        ],
      },
    ],
  },
];

export const CHECKLIST_COUNT = CHECKLIST_PHASES.reduce(
  (total, phase) => total + phase.sections.reduce((sum, section) => sum + section.items.length, 0),
  0,
);
