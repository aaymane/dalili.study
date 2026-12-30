import QaList from '@/components/QaList';
import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import Link from 'next/link';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = 'https://dalili.study';

export const metadata: Metadata = {
  title: 'Budget étudiant étranger en France : chiffres réels 2026',
  description: "Combien coûte réellement la vie étudiante en France en 2026 ? 891,80 €/mois depuis décembre 2026, CAF, CSS, droits d'inscription, CVEC, bourses — 20 questions avec chiffres vérifiés.",
  alternates: { canonical: `${SITE_URL}/faq/budget-etudiant-france` },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Budget étudiant étranger en France : chiffres réels 2026',
    description: "Visa 891,80 €/mois depuis décembre 2026, CAF, CSS gratuite, droits d'inscription, CVEC 105 €, bourses — tout ce que coûte réellement la vie étudiante en France.",
    url: `${SITE_URL}/faq/budget-etudiant-france`,
    siteName: 'Dalili',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

const FAQ_ITEMS = [
  {
    q: "Quel est le budget minimum pour étudier en France ?",
    a: "Selon le consulat français, l'étudiant doit justifier de 891,80 €/mois minimum depuis le 1er décembre 2026 (877,50 €/mois d’août à novembre 2026, 615 €/mois avant août 2026 — décret n° 2026-526 du 22 juin 2026). En pratique, un mois en chambre Crous coûte environ 590 à 900 € hors Île-de-France et 760 à 1 140 € à Paris, sans aide : loyer, courses, transport, hygiène et mutuelle (montants Campus France, mars 2026), plus 30 € de téléphone et wifi. Dans le privé, l'UNEF estime en 2026 le mois d'un étudiant de 1 080,55 € à Limoges à 1 618,41 € à Paris.",
    source: "Service-public.fr, Légifrance, Campus France (mars 2026), UNEF (août 2026)",
  },
  {
    q: "Que signifie l'exigence de ressources du consulat pour le visa ?",
    a: "Le consulat exige que l'étudiant justifie de ressources couvrant un montant mensuel × le nombre de mois de séjour : 615 €/mois (7 380 € pour 12 mois) jusqu'au 31 juillet 2026, puis 877,50 €/mois à partir du 1er août 2026 (décret n° 2026-526 du 22 juin 2026) et 891,80 €/mois (environ 10 702 € pour 12 mois) depuis le 1er décembre 2026, avec la revalorisation du SMIC. Ces ressources peuvent être : compte bancaire personnel, virement mensuel des parents, bourse (Campus France ou gouvernement), lettre de garant avec justificatif de revenus. La somme doit être disponible au moment de la demande de visa.",
    source: "france-visas.gouv.fr, légifrance.gouv.fr",
  },
  {
    q: "Combien coûte réellement la vie étudiante en France ?",
    a: "Montants publiés par Campus France en mars 2026, par mois. Chambre Crous : 250 à 500 € en région, 300 à 650 € en Île-de-France. Studio chez un propriétaire : 300 à 900 € en région, 550 à 1 300 € en Île-de-France. Courses : 170 à 210 € en région, 220 à 250 € en Île-de-France. Carte de transport : 20 à 35 € en région, 90,80 € en Île-de-France. Entretien et hygiène : 100 €. Mutuelle et responsabilité civile : à partir de 20 €. Dans les grandes métropoles, les prix sont souvent proches de ceux de Paris. La plupart des étudiants hors UE n'ont plus droit à l'APL depuis le 1er juillet 2026 : ne la déduis pas d'avance.",
    source: "Campus France, mars 2026",
  },
  {
    q: "Tous les étudiants étrangers ont-ils droit à la CAF ?",
    a: "Non, plus depuis le 1er juillet 2026. Un étudiant hors UE/EEE/Suisse doit être boursier sur critères sociaux (CROUS — pas Eiffel, BGF ou une bourse de son pays), en contrat d'apprentissage, en contrat de professionnalisation, ou salarié pour garder le droit à l'APL/ALS. Sans l'une de ces conditions, l'aide est refusée, y compris pour les bénéficiaires déjà en cours de versement avant cette date.",
    source: "Légifrance — loi n° 2026-103 du 19 février 2026, art. 179 ; décret n° 2026-552 du 27 juin 2026",
  },
  {
    q: "Combien reçoit-on de la CAF en France ?",
    a: "Pour les étudiants éligibles (voir condition ci-dessus), le montant dépend du loyer, de la ville, du type de logement et des ressources. Il n'existe pas de montant fixe : fais la simulation sur caf.fr, qui applique désormais la condition d'éligibilité. Délai pour recevoir le premier versement : 2 à 4 mois.",
    source: "CAF.fr",
  },
  {
    q: "La CSS est-elle vraiment gratuite pour les étudiants ?",
    a: "Oui. La Complémentaire Santé Solidaire (CSS) est gratuite pour les personnes dont les ressources sont de 10 421 €/an au plus pour une personne seule (environ 868 €/mois ; service-public.gouv.fr, relu le 28/12/2026). Elle couvre les consultations, médicaments, soins dentaires et optique à 100 %. La demande se fait sur ameli.fr ou en CPAM.",
    source: "Ameli.fr 2025",
  },
  {
    q: "Quels sont les frais d'inscription à l'université en France ?",
    a: "Depuis 2019, les étudiants non-européens paient des droits différenciés. En 2026-2027 : Licence : 2 902 €/an. Master : 3 950 €/an. Doctorat : 398 €/an. Cependant, plus de 50 % des universités ont voté des exonérations partielles ou totales. Toujours vérifier la politique d'exonération de l'établissement visé.",
    source: "MESR, Campus France 2025",
  },
  {
    q: "Combien coûte la CVEC ?",
    a: "La CVEC (Contribution Vie Étudiante et de Campus) est de 105 € pour l'année universitaire 2026-2027 (service-public.gouv.fr). C'est un paiement unique annuel sur messervices.etudiant.gouv.fr. Exonérés : boursiers du gouvernement français. La CVEC est obligatoire pour finaliser l'inscription dans tous les établissements.",
    source: "CNOUS 2025-2026",
  },
  {
    q: "Peut-on travailler pour financer ses études en France ?",
    a: "Oui, jusqu'à 964 heures par an (hors UE). Salaire minimum : 12,51 €/h brut (SMIC, depuis le 1er décembre 2026). Revenus potentiels : 20h/semaine pendant 8 mois ≈ 640 h × 12,51 € = 8 006 € brut annuel. Les jobs étudiants courants : restauration, distribution, babysitting, tutorat (15-20 €/h).",
    source: "Service-public.fr, SMIC 2026",
  },
  {
    q: "Existe-t-il des bourses pour les étudiants étrangers en France ?",
    a: "Principales bourses disponibles : 1) Bourses du gouvernement français (BGF) via Campus France : exonération droits + allocation. 2) Bourses Eiffel (Excellences) : 1 200 €/mois en Master, 2 000 €/mois en Doctorat. 3) Bourses d'établissements. 4) Bourses des gouvernements d'origine. 5) Bourses ONG (IMF, Agence Française de Développement).",
    source: "Campus France, bourses.campusfrance.org",
  },
  {
    q: "Quel est le budget logement minimum en France ?",
    a: "En chambre Crous : 250 à 500 € par mois en région, 300 à 650 € en Île-de-France. En résidence privée : 300 à 650 € en région, 550 à 900 € en Île-de-France. En studio chez un propriétaire : 300 à 900 € en région, 550 à 1 300 € en Île-de-France. Prévois aussi le dépôt de garantie, un à deux mois de loyer. L'APL reste possible pour les boursiers sur critères sociaux, les apprentis, les contrats de professionnalisation et les salariés.",
    source: "Campus France, mars 2026 ; Légifrance",
  },
  {
    q: "Y a-t-il des réductions transport pour les étudiants ?",
    a: "Oui : carte de transport étudiant dans la plupart des villes (50 % de réduction). À Paris : forfait annuel étudiant à 392,30 € (Campus France, mars 2026). SNCF Carte Avantage Jeune (jusqu'à 30 % sur les trains longue distance). Vélo : Vélib', Lime, Bird souvent sans abonnement.",
    source: "Régies de transport locales 2025",
  },
  {
    q: "Comment ouvrir un compte bancaire sans adresse fixe en France ?",
    a: "Plusieurs solutions : 1) Banques en ligne sans conditions de résidence (Wise, N26, Revolut) — compte ouvert en ligne depuis l'étranger. 2) La Banque Postale : ouvre les comptes aux étudiants sur présentation du visa. 3) BNP Paribas, Société Générale : offres étudiantes avec justificatif d'inscription. 4) HelloBank, Monabanq : 100 % en ligne.",
    source: "Dalili — Guide banque",
  },
  {
    q: "Quel est le coût des repas dans les restaurants universitaires CROUS ?",
    a: "Depuis le 4 mai 2026, le repas au restaurant universitaire (RU) coûte 1 € pour tous les étudiants — plat principal + au plus deux accompagnements, une fois par service. Éligible : carte d'étudiant, carte d'étudiant des métiers (apprentis, alternants), doctorants, services civiques, avec un compte Izly actif pour justifier le statut. Ce n'est plus réservé aux boursiers : le tarif de 3,30 € pour les non-boursiers est obsolète.",
    source: "lescrous.fr, etudiant.gouv.fr 2026",
  },
  {
    q: "Quel est le budget alimentation moyen d'un étudiant en France ?",
    a: "Campus France estime les courses du mois à 170 à 210 € en région et 220 à 250 € en Île-de-France (mars 2026). Le repas au restaurant universitaire coûte 1 € pour tous les étudiants depuis le 4 mai 2026, contre 3,30 € avant : un repas par jour pendant 30 jours revient à 30 €.",
    source: "Campus France, mars 2026 ; lescrous.fr",
  },
  {
    q: "Comment minimiser les frais de transfert d'argent international ?",
    a: "Comparatif de coûts pour envoyer 500 € du Maroc : Western Union/MoneyGram : 8-15 €. Wise : 2-4 €. Transfert bancaire SWIFT : 15-30 €. Recommandation : Wise (wise.com) pour régularité et transparence. Taux de change : vérifier le cours officiel sur xe.com.",
    source: "Comparaison Dalili 2026",
  },
  {
    q: "La Sécurité Sociale est-elle gratuite pour les étudiants étrangers ?",
    a: "Oui. Tout étudiant inscrit dans un établissement français est affilié à la Sécurité Sociale étudiante gratuitement (cotisation 0 € depuis la réforme de 2018). L'inscription se fait auprès de l'Assurance Maladie après l'arrivée. Le numéro de Sécurité Sociale définitif est attribué après 3-6 mois.",
    source: "Ameli.fr",
  },
  {
    q: "Que couvre la Sécurité Sociale étudiante en France ?",
    a: "La Sécurité Sociale rembourse : 70 % des consultations médicament (avec médecin traitant). 80 % des actes chirurgicaux. 65 % des médicaments de base. 100 % des soins en ALD (maladies longue durée). La CSS (complémentaire) couvre les 30 % restants pour les étudiants éligibles (revenus < 10 421 €/an).",
    source: "Ameli.fr 2026",
  },
  {
    q: "Comment estimer son budget avant de partir ?",
    a: "Utiliser le simulateur de budget de Dalili (dalili.study/simulateur) qui calcule le budget selon la ville, le type de logement et la situation de bourse. Autre outil : le simulateur CAF en ligne. Les estimations Erasmus Student Network par ville sont également fiables pour avoir un ordre de grandeur.",
    source: "dalili.study/simulateur",
  },
  {
    q: "Quelles dépenses prévoir pour l'installation initiale ?",
    a: "Dépenses one-time à l'arrivée : CVEC : 105 €. Dépôt de garantie (caution) : 1-2 mois de loyer. Frais d'agence : 0-1 mois de loyer. Équipement logement (si non meublé) : 300-800 €. Forfait mobile : dès 2 €/mois (Campus France). Prévoir un fonds d'urgence de 1 000-2 000 €.",
    source: "Estimations Dalili 2026",
  },
  {
    q: "Les ressources pour visa peuvent-elles inclure une bourse ?",
    a: "Oui. Les bourses officielles (Campus France, Eiffel, gouvernement français) comptent intégralement dans les ressources. Les bourses des gouvernements d'origine sont acceptées si elles sont documentées (lettre officielle d'attribution). Les prêts étudiants de banques reconnues sont aussi acceptables sous conditions.",
    source: "france-visas.gouv.fr",
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(item => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function FaqBudgetPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="page">
        <PageTop
          crumbs={[{ label: 'Questions fréquentes' }, { label: 'Budget' }]}
          title={<>Budget étudiant étranger en France : chiffres réels 2026</>}
          lead={<>{"891,80 €/mois pour le visa depuis décembre 2026 (877,50 € d’août à novembre 2026, 615 € avant août 2026), CAF, CSS, droits d'inscription, CVEC — 20 questions avec des chiffres réels et des sources officielles vérifiées pour 2026."}</>}
        />
        <div className="day">
        <div className="day-inner">


          <QaList items={FAQ_ITEMS} />

                    <nav className="next-list" aria-label="Pour continuer">
            <p className="next-list-title">Pour continuer</p>
            <ul>
              {[
                { label: 'FAQ Logement étudiant en France 2026', href: '/faq/logement-etudiant-france' },
                { label: 'FAQ Visa étudiant France 2026', href: '/faq/visa-etudiant-france' },
                { label: 'FAQ Arrivée en France — CAF, ANEF, Sécurité Sociale', href: '/faq/arrivee-france-etudiant' },
                { label: 'Guides par ville — coût de la vie', href: '/villes' },
                { label: 'Tous les guides blog Dalili', href: '/blog' },
              ].map(link => (
                <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
              ))}
            </ul>
          </nav>

        </div>
        </div>
      </main>
    </>
  );
}
