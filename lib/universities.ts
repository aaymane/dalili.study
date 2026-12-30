import OFFICIAL from '@/lib/data/universities-official.json';
import { costFields } from '@/lib/data/cost-of-living';

export interface University {
  slug: string;
  name: string;
  city: string;
  region: string;
  type: string;
  students: number;
  /** Étudiants étrangers venus d'un système scolaire étranger. */
  internationalStudents: number;
  /** Diplômés de master entrés dans la vie active : part en emploi salarié en France 18 mois après. */
  master: { cohort: number; leavers: number; employed18: number } | null;
  tuitionLicence: number;
  tuitionMaster: number;
  popularPrograms: string[];
  costCrous: string;
  costPrivate: string;
  costFood: string;
  monthlyBudgetMin: number;
  monthlyBudgetMax: number;
  pros: string[];
  cons: string[];
  avis: string;
  websiteUrl: string;
  crousUrl: string;
  campusFranceUrl: string;
  relatedArticles: { slug: string; title: string }[];
  thumbnail: string;
}

/** Effectifs et emploi : données ouvertes du ministère (scripts/fetch-universities.mjs). */
const official = (slug: keyof typeof OFFICIAL.universities) => {
  const { students, international, master } = OFFICIAL.universities[slug];
  return { students, internationalStudents: international, master };
};

/** Budget de la ville de l'université, depuis la même source que les fiches ville. */
const uniCosts = (city: string) => {
  const { costCrous, costStudio, costFood, monthlyBudgetMin, monthlyBudgetMax } = costFields(city);
  return { costCrous, costPrivate: costStudio, costFood, monthlyBudgetMin, monthlyBudgetMax };
};

export const UNIVERSITIES: Record<string, University> = {
  'universite-de-bordeaux': {
    slug: 'universite-de-bordeaux',
    ...official('universite-de-bordeaux'),
    name: 'Université de Bordeaux',
    city: 'Bordeaux',
    region: 'Nouvelle-Aquitaine',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Droit et sciences politiques',
      'Sciences économiques et gestion',
      'Médecine et pharmacie',
      'Informatique et mathématiques',
      'Psychologie',
      'Sciences humaines et sociales',
    ],
    ...uniCosts('Bordeaux'),
    pros: [
      'Grande ville dynamique avec une vie étudiante très active',
      'Réputation internationale solide, notamment en droit et médecine',
      'Proche de l\'océan Atlantique et des plages (30 min en vélo)',
      'Réseau TBM bien développé, vélos à 25€/mois',
      'Nombreuses associations étudiantes et événements culturels',
      'Bonne liaison TGV avec Paris (2h)',
    ],
    cons: [
      'Marché locatif de plus en plus tendu — loyers en forte hausse depuis 2020',
      'Campus Victoire et Carreire éloignés du campus Pessac central',
      'Délais CROUS pour obtenir une chambre parmi les plus longs de France',
    ],
    avis: "Bordeaux est l'une des meilleures villes universitaires françaises pour les étudiants maghrébins. La ville est jeune (40% de la population a moins de 35 ans), bien connectée et moins chère que Paris. Pour le logement, commencez la demande CROUS en janvier — les places partent vite. Si vous êtes en droit ou en gestion, l'Université de Bordeaux est un choix solide avec une vraie reconnaissance internationale.",
    websiteUrl: 'https://www.u-bordeaux.fr',
    crousUrl: 'https://www.crous-bordeaux.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'trouver-logement-france-depuis-etranger', title: 'Trouver un logement en France depuis l\'étranger' },
      { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget étudiant étranger en France 2026' },
    ],
    thumbnail: '/images/universites/bordeaux.webp',
  },

  'universite-de-nantes': {
    slug: 'universite-de-nantes',
    ...official('universite-de-nantes'),
    name: 'Nantes Université',
    city: 'Nantes',
    region: 'Pays de la Loire',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Sciences de l\'ingénieur',
      'Médecine et santé',
      'Sciences économiques',
      'Droit',
      'Langues et littératures',
    ],
    ...uniCosts('Nantes'),
    pros: [
      'Ville très agréable et bien organisée',
      'Coût de la vie plus abordable qu\'à Bordeaux',
      'Tissu économique dynamique (Airbus, biotechs)',
    ],
    cons: [
      'Moins connue à l\'international que Paris ou Lyon',
      'Météo pluvieuse',
    ],
    avis: 'Nantes est une très bonne option pour un budget maîtrisé avec un niveau de vie agréable. La ville se développe rapidement et le tissu économique local ouvre de bonnes perspectives d\'alternance et d\'emploi.',
    websiteUrl: 'https://www.univ-nantes.fr',
    crousUrl: 'https://www.crous-nantes.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget étudiant étranger en France 2026' },
    ],
    thumbnail: '/images/universites/nantes.webp',
  },

  'universite-de-lille': {
    slug: 'universite-de-lille',
    ...official('universite-de-lille'),
    name: 'Université de Lille',
    city: 'Lille',
    region: 'Hauts-de-France',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Médecine',
      'Droit',
      'Sciences et technologies',
      'Lettres et sciences humaines',
      'Sciences économiques',
    ],
    ...uniCosts('Lille'),
    pros: [
      'L\'une des plus grandes universités de France',
      'Loyers parmi les plus abordables des grandes villes',
      'Excellent réseau de transport (métro automatique)',
      'Proximité avec Paris (55 min en TGV), Bruxelles et Londres',
    ],
    cons: [
      'Ville parfois sous-estimée par les étudiants étrangers',
      'Météo nordique (pluie et grisaille fréquents)',
    ],
    avis: 'Lille est la grande surprise des villes universitaires françaises. Loyers bas, métro efficace, ville étudiante animée et connections vers Paris, Bruxelles et Londres. Idéale pour les étudiants à petit budget qui veulent rester bien connectés.',
    websiteUrl: 'https://www.univ-lille.fr',
    crousUrl: 'https://www.crous-lille.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'trouver-logement-france-depuis-etranger', title: 'Trouver un logement en France depuis l\'étranger' },
    ],
    thumbnail: '/images/universites/lille.webp',
  },

  'sorbonne-universite': {
    slug: 'sorbonne-universite',
    ...official('sorbonne-universite'),
    name: 'Sorbonne Université',
    city: 'Paris',
    region: 'Île-de-France',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Lettres et sciences humaines',
      'Sciences et ingénierie (Jussieu)',
      'Médecine',
      'Histoire et géographie',
      'Philosophie',
    ],
    ...uniCosts('Paris'),
    pros: [
      'Prestige international inégalé',
      'Campus en plein Quartier Latin (5e arrondissement)',
      'Accès aux ressources culturelles parisiennes (musées gratuits -26 ans)',
      'Réseau alumni mondial',
    ],
    cons: [
      'Logement extrêmement difficile à trouver — places CROUS très rares',
      'Budget mensuel parmi les plus élevés de France',
      'Certains campus (Jussieu) peu esthétiques',
    ],
    avis: 'La Sorbonne ouvre des portes inégalées — mais le coût de Paris est réel. Prévoyez 3 mois de réserve à l\'arrivée, commencez la recherche de logement 6 mois avant et considérez les arrondissements périphériques (18e, 19e, 20e) ou la banlieue proche.',
    websiteUrl: 'https://www.sorbonne-universite.fr',
    crousUrl: 'https://www.crous-paris.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'etudier-paris-etudiant-etranger-guide', title: 'Étudier à Paris en tant qu\'étudiant étranger' },
      { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget étudiant étranger en France 2026' },
    ],
    thumbnail: '/images/universites/sorbonne.webp',
  },

  'universite-lyon-1': {
    slug: 'universite-lyon-1',
    ...official('universite-lyon-1'),
    name: 'Université Claude Bernard Lyon 1',
    city: 'Lyon',
    region: 'Auvergne-Rhône-Alpes',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Médecine et pharmacie',
      'Sciences et technologies',
      'Biologie et sciences de la vie',
      'Sciences de la Terre et planétologie',
      'STAPS (Sciences et Techniques des Activités Physiques et Sportives)',
      'Odontologie (chirurgie dentaire)',
    ],
    ...uniCosts('Lyon'),
    pros: [
      'Pôle santé de référence mondiale — CHU Lyon classé top 10 hôpitaux universitaires',
      'Partenariats industriels exceptionnels (bioMérieux, Sanofi, Mérieux NutriSciences)',
      'Campus La Doua : l\'un des plus modernes et équipés de France',
      'Réseau TCL excellent (métro, tram, bus) à 32€/mois',
      'À 2h de Paris en TGV, 2h de Marseille',
    ],
    cons: [
      'Spécialisation sciences/santé — moins polyvalente que Paris ou Bordeaux',
      'Marché locatif tendu, notamment en septembre',
      'Pollution atmosphérique en hiver (vallée du Rhône)',
    ],
    avis: 'Lyon 1 est notre recommandation numéro 1 pour les étudiants en sciences de la santé et biotechnologies. La concentration de laboratoires de recherche, d\'entreprises pharmaceutiques et de CHU autour du campus est unique en France. Budget plus élevé qu\'à Toulouse ou Lille, mais l\'accès direct à l\'industrie pharmaceutique mondiale compense largement.',
    websiteUrl: 'https://www.univ-lyon1.fr',
    crousUrl: 'https://www.crous-lyon.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'visa-etudiant-france-maroc-2026', title: 'Visa étudiant France - Maroc 2026' },
      { slug: 'bourses-etudes-etudiants-etrangers-france-2026', title: 'Bourses études étudiants étrangers France 2026' },
    ],
    thumbnail: '/images/universites/lyon1.webp',
  },

  'universite-toulouse-3': {
    slug: 'universite-toulouse-3',
    ...official('universite-toulouse-3'),
    name: 'Université de Toulouse',
    city: 'Toulouse',
    region: 'Occitanie',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Sciences et ingénierie (aéronautique, mécanique, génie civil)',
      'Informatique et mathématiques',
      'Médecine et pharmacie',
      'Biologie et biotechnologies',
      'Sciences de la Terre et planétologie',
      'STAPS et kinésithérapie',
    ],
    ...uniCosts('Toulouse'),
    pros: [
      'Proximité directe avec Airbus, Thales, ATR, Safran — stages et emplois aéronautique',
      'Loyers de la ville parmi les plus bas des villes présentées sur Dalili (Carte des loyers 2025, ANIL)',
      'Campus Rangueil moderne : équipements de pointe en ingénierie et biosciences',
      'Top 5 France en sciences de l\'espace et planétologie',
      'Communauté maghrébine très établie à Toulouse',
      'Tisséo métro lignes A et B : mobilité excellente',
    ],
    cons: [
      'Spécialisée sciences/santé — moins polyvalente que Lyon ou Bordeaux',
      'Logement difficile à trouver en septembre (forte croissance de la ville)',
      'Moins connue que Lyon 1 dans les classements internationaux généraux',
    ],
    avis: 'Paul Sabatier est le choix évident pour les étudiants en ingénierie aéronautique, spatiale ou en biosciences avec un budget maîtrisé. L\'accès aux entreprises comme Airbus et Thales depuis le campus est une opportunité unique en France.',
    websiteUrl: 'https://www.univ-tlse3.fr',
    crousUrl: 'https://www.crous-toulouse.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'visa-etudiant-france-maroc-2026', title: 'Visa étudiant France - Maroc 2026' },
      { slug: 'alternance-etudiant-etranger-france', title: 'Alternance étudiant étranger France' },
    ],
    thumbnail: '/images/universites/toulouse3.webp',
  },

  'universite-de-montpellier': {
    slug: 'universite-de-montpellier',
    ...official('universite-de-montpellier'),
    name: 'Université de Montpellier',
    city: 'Montpellier',
    region: 'Occitanie',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Médecine (faculté fondée en 1220 — la plus ancienne d\'Europe)',
      'Pharmacie et odontologie',
      'Droit et science politique',
      'Sciences économiques et gestion',
      'Sciences et technologies',
      'Biologie et écologie',
    ],
    ...uniCosts('Montpellier'),
    pros: [
      'La faculté de médecine la plus ancienne d\'Europe — fondée en 1220',
      'Prestige international exceptionnel en médecine et pharmacie',
      '15% d\'étudiants internationaux — campus très multiculturel',
      '300 jours de soleil, mer Méditerranée à 12 km',
      'Grande communauté africaine et maghrébine très intégrée',
      'Budget plus abordable que Lyon ou Paris',
    ],
    cons: [
      'Marché locatif très tendu toute l\'année',
      'Moins d\'offres de stages industriels que Lyon ou Toulouse',
      'Réseau de transport limité à certaines zones périphériques',
    ],
    avis: 'L\'Université de Montpellier est notre recommandation absolue pour la médecine et la pharmacie. La réputation de la faculté de médecine (fondée en 1220) est réelle et reconnue internationalement. Qualité de vie méditerranéenne exceptionnelle.',
    websiteUrl: 'https://www.umontpellier.fr',
    crousUrl: 'https://www.crous-montpellier.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'visa-etudiant-france-maroc-2026', title: 'Visa étudiant France - Maroc 2026' },
      { slug: 'carte-vitale-etudiant-etranger-guide', title: 'Ameli étudiant étranger : inscription et carte Vitale' },
    ],
    thumbnail: '/images/universites/montpellier.webp',
  },

  'universite-de-strasbourg': {
    slug: 'universite-de-strasbourg',
    ...official('universite-de-strasbourg'),
    name: 'Université de Strasbourg',
    city: 'Strasbourg',
    region: 'Grand Est',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Droit européen et droit international (référence nationale)',
      'Sciences politiques et relations internationales',
      'Médecine et pharmacie',
      'Chimie et sciences des matériaux (3 Prix Nobel)',
      'Langues étrangères appliquées',
      'Sciences économiques et gestion',
    ],
    ...uniCosts('Strasbourg'),
    pros: [
      'Parlement Européen et Conseil de l\'Europe à 500m — stages institutionnels uniques',
      '20% d\'étudiants étrangers — la plus internationale des universités françaises de province',
      'Label IdEx — excellence de recherche reconnue nationalement',
      '3 Prix Nobel de chimie — pôle recherche de niveau mondial',
      'Double culture franco-allemande — employabilité exceptionnelle en Europe',
    ],
    cons: [
      'Hiver froid et brumeux — choc climatique pour les étudiants du Maghreb',
      'Moins d\'opportunités industrielles privées que Lyon ou Toulouse',
      'Relativement isolée géographiquement des autres grandes villes françaises',
    ],
    avis: 'Strasbourg est la recommandation numéro 1 pour le droit européen et les relations internationales. La proximité des institutions de l\'UE est un avantage académique et professionnel unique en France.',
    websiteUrl: 'https://www.unistra.fr',
    crousUrl: 'https://www.crous-strasbourg.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'visa-etudiant-france-maroc-2026', title: 'Visa étudiant France - Maroc 2026' },
      { slug: 'titre-sejour-etudiant-france-renouvellement', title: 'Titre de séjour étudiant : renouvellement' },
    ],
    thumbnail: '/images/universites/strasbourg.webp',
  },

  'aix-marseille-universite': {
    slug: 'aix-marseille-universite',
    ...official('aix-marseille-universite'),
    name: 'Aix-Marseille Université',
    city: 'Marseille',
    region: 'Provence-Alpes-Côte d\'Azur',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Médecine et pharmacie (CHU de Marseille)',
      'Droit et sciences politiques',
      'Sciences et technologies',
      'Économie et gestion',
      'Lettres, langues et arts',
      'Sciences humaines et sociales',
    ],
    ...uniCosts('Marseille'),
    pros: [
      'Deuxième université publique de France par la taille : presque toutes les disciplines',
      'La plus grande communauté maghrébine de France — intégration la plus naturelle',
      'Label A*MIDEX — excellence de recherche et ressources exceptionnelles',
      '300 jours de soleil, calanques classées UNESCO à 15 min',
      'Ville méditerranéenne cosmopolite — 2 600 ans d\'histoire',
      'Loyers moins chers que Paris, Nice ou Lyon pour une qualité méditerranéenne',
    ],
    cons: [
      'Campus très dispersés entre Marseille et Aix-en-Provence (35 km) — vérifier avant de choisir son logement',
      'Réputation sécurité dans certains quartiers — bien choisir son secteur',
      'Réseau RTM (bus/métro) limité dans certaines zones',
    ],
    avis: 'Aix-Marseille est l\'université qui offre la plus grande facilité d\'intégration pour les étudiants maghrébins et africains — la communauté est immense et bien organisée. L\'offre de formations est quasi-illimitée. Attention aux campus dispersés : bien vérifier la localisation de sa formation avant de choisir son logement.',
    websiteUrl: 'https://www.univ-amu.fr',
    crousUrl: 'https://www.crous-aix-marseille.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'visa-etudiant-france-maroc-2026', title: 'Visa étudiant France - Maroc 2026' },
      { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget mensuel étudiant étranger 2026' },
    ],
    thumbnail: '/images/universites/aix-marseille.webp',
  },

  'universite-cote-azur': {
    slug: 'universite-cote-azur',
    ...official('universite-cote-azur'),
    name: "Université Côte d'Azur",
    city: 'Nice',
    region: "Provence-Alpes-Côte d'Azur",
    type: 'Université publique · Label IdEx',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Informatique et intelligence artificielle',
      'Mathématiques et physique',
      'Médecine et pharmacie',
      'Droit et sciences politiques',
      'Sciences de la Terre et environnement',
      'Management et économie',
    ],
    ...uniCosts('Nice'),
    pros: [
      "Label d'excellence IdEx — reconnue mondialement en mathématiques et IA",
      "Sophia Antipolis à 20 min : 2 400 entreprises tech dont Google, IBM, Amadeus",
      "Aéroport Nice direct vers le Maghreb (Casablanca, Alger, Tunis)",
      "20% d'étudiants étrangers — campus très international",
      "Mer Méditerranée à 10 min, soleil toute l'année",
      "Partenariats INRIA, CNRS, Université de Monaco et universités italiennes",
    ],
    cons: [
      "Une des villes les plus chères de France hors Paris pour le logement",
      "Marché locatif très tendu toute l'année",
      "Moins d'industries lourdes qu'à Lyon ou Toulouse",
    ],
    avis: "L'UCA est notre recommandation n°1 pour les étudiants en informatique/IA et en sciences. Le label IdEx garantit un niveau de recherche mondial, et Sophia Antipolis à 20 min offre un accès direct à 40 000 emplois tech.",
    websiteUrl: 'https://univ-cotedazur.fr',
    crousUrl: 'https://www.crous-nice.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'informatique-france-etudiant-etranger', title: 'Étudier l\'informatique en France : guide 2026' },
      { slug: 'bourses-etudes-etudiants-etrangers-france-2026', title: 'Bourses études étudiants étrangers France 2026' },
    ],
    thumbnail: '/images/universites/cote-azur.webp',
  },

  'universite-rennes-1': {
    slug: 'universite-rennes-1',
    ...official('universite-rennes-1'),
    name: 'Université de Rennes',
    city: 'Rennes',
    region: 'Bretagne',
    type: 'Université publique · Label Bienvenue en France ⭐⭐⭐',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Droit et sciences juridiques',
      'Informatique et cybersécurité',
      'Mathématiques et physique',
      'Médecine et pharmacie',
      'Sciences économiques',
      'Chimie et biologie',
    ],
    ...uniCosts('Rennes'),
    pros: [
      "Capitale française de la cybersécurité — IRISA, Orange Cyberdefense, Thales DIS sur campus",
      "Appartement seul autour de 636 € par mois, moins qu’à Bordeaux ou Lyon (ANIL 2025)",
      "1h30 de Paris en TGV — proximité capitale sans le coût parisien",
      "French Tech Rennes très active — nombreuses startups et stages informatiques",
      "Ville 100% étudiante : 70 000 étudiants pour 220 000 habitants",
      "Label Bienvenue en France ⭐⭐⭐ — très bon accueil des étudiants étrangers",
    ],
    cons: [
      "Météo pluvieuse et grise — Bretagne oblige",
      "Moins d'industries lourdes que Lyon ou Toulouse",
      "Moins connue à l'international que Paris, Lyon ou Nice",
    ],
    avis: "Rennes est notre recommandation n°1 pour l'informatique, la cybersécurité et le droit avec un budget maîtrisé. Orange Cyberdefense et Thales DIS recrutent directement sur campus.",
    websiteUrl: 'https://www.univ-rennes.fr',
    crousUrl: 'https://www.crous-rennes.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'informatique-france-etudiant-etranger', title: 'Étudier l\'informatique en France : guide 2026' },
      { slug: 'alternance-etudiant-etranger-france', title: 'Alternance étudiant étranger France' },
    ],
    thumbnail: '/images/universites/rennes1.webp',
  },

  'universite-grenoble-alpes': {
    slug: 'universite-grenoble-alpes',
    ...official('universite-grenoble-alpes'),
    name: 'Université Grenoble Alpes',
    city: 'Grenoble',
    region: 'Auvergne-Rhône-Alpes',
    type: 'Université publique · Label IdEx',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Physique et nanosciences',
      'Informatique et intelligence artificielle',
      'Ingénierie et énergie',
      'Médecine et sciences de la santé',
      'Droit et sciences politiques',
      'Mathématiques appliquées',
    ],
    ...uniCosts('Grenoble'),
    pros: [
      "Campus scientifique unique en Europe : CEA, ILL (réacteur nucléaire), ESRF (synchrotron), CNRS",
      "18% d'étudiants étrangers — l'une des universités les plus internationales de France",
      "Alpes à 30 min — ski fortement réduit pour les étudiants UGA",
      "Schneider Electric, STMicroelectronics, Soitec — stages directs depuis le campus",
      "Label IdEx — excellence académique et recherche mondiale",
      "Budget plus accessible qu'à Lyon ou Paris pour une qualité comparable",
    ],
    cons: [
      "Hiver froid, peu ensoleillé et brumeux en cuvette alpine",
      "Ville perçue comme austère et moins festive que Lyon ou Bordeaux",
      "Éloignée de la mer (3h minimum)",
    ],
    avis: "Grenoble Alpes est notre recommandation absolue pour la physique, les nanosciences, l'énergie et l'ingénierie. Nulle part ailleurs en France vous n'accéderez à autant d'équipements scientifiques sur un seul campus (CEA, ILL, ESRF).",
    websiteUrl: 'https://www.univ-grenoble-alpes.fr',
    crousUrl: 'https://www.crous-grenoble.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'alternance-etudiant-etranger-france', title: 'Alternance étudiant étranger France' },
      { slug: 'bourses-etudes-etudiants-etrangers-france-2026', title: 'Bourses études étudiants étrangers France 2026' },
    ],
    thumbnail: '/images/universites/grenoble-alpes.webp',
  },

  'universite-clermont-auvergne': {
    slug: 'universite-clermont-auvergne',
    ...official('universite-clermont-auvergne'),
    name: 'Université Clermont Auvergne',
    city: 'Clermont-Ferrand',
    region: 'Auvergne-Rhône-Alpes',
    type: 'Université publique · Label I-SITE',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Médecine et pharmacie',
      'Sciences et ingénierie (chimie, physique, mécanique)',
      'Droit et sciences politiques',
      'Informatique et mathématiques',
      'Chimie et matériaux (spécialité caoutchouc)',
      'STAPS (sport)',
    ],
    ...uniCosts('Clermont-Ferrand'),
    pros: [
      "Loyers parmi les plus bas des villes présentées sur Dalili",
      "Label I-SITE — université d'excellence malgré sa taille modeste",
      "Michelin siège mondial : chaires de recherche et recrutement direct sur campus",
      "Limagrain (géant mondial des semences) également présent à Clermont",
      "Volcans et Géoparc UNESCO du Massif Central à 15 min",
      "Ville très sûre et studieuse, idéale pour se concentrer",
    ],
    cons: [
      "Moins connue à l'international — prestige CV moindre que Lyon ou Paris",
      "Réseau transport moins dense que les grandes métropoles",
      "Vie culturelle et nocturne limitée",
    ],
    avis: "L'UCA est notre recommandation absolue pour le budget ultra-serré. Les loyers y sont parmi les plus bas des villes présentées sur Dalili. Michelin présent sur campus = débouchés directs en mécanique, chimie et matériaux. Le label I-SITE garantit un niveau académique supérieur à sa réputation.",
    websiteUrl: 'https://www.uca.fr',
    crousUrl: 'https://www.crous-clermont.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget mensuel étudiant étranger 2026' },
      { slug: 'alternance-etudiant-etranger-france', title: 'Alternance étudiant étranger France' },
    ],
    thumbnail: '/images/universites/clermont-auvergne.webp',
  },

  'universite-bourgogne': {
    slug: 'universite-bourgogne',
    ...official('universite-bourgogne'),
    name: 'Université Bourgogne Europe',
    city: 'Dijon',
    region: 'Bourgogne-Franche-Comté',
    type: 'Université publique',
    tuitionLicence: 2902,
    tuitionMaster: 3950,
    popularPrograms: [
      'Droit et sciences juridiques',
      'Sciences économiques et gestion',
      'Lettres, langues et arts',
      'Sciences et ingénierie',
      'Agronomie et sciences du vin (AgroSup Dijon)',
      'STAPS et sciences du sport',
    ],
    ...uniCosts('Dijon'),
    pros: [
      "Droit viti-vinicole unique au monde — filière liée au terroir de Bourgogne",
      "AgroSup Dijon : référence mondiale en agronomie et sciences du vivant",
      "Loyers de la ville parmi les plus bas des villes présentées sur Dalili (Carte des loyers 2025, ANIL)",
      "Centre historique de Dijon classé UNESCO — qualité de vie exceptionnelle",
      "1h35 de Paris en TGV",
      "Très bonne reconnaissance en droit, économie et sciences",
    ],
    cons: [
      "Moins connue à l'international que les grandes métropoles",
      "Moins d'offres de stage dans les secteurs tech/finance/luxe",
      "Hiver continental froid (gel possible décembre-février)",
    ],
    avis: "L'Université de Bourgogne est une pépite méconnue pour les étudiants en droit et agronomie. Son droit viti-vinicole est une spécialité mondiale unique. Loyers modérés et cadre de vie exceptionnel.",
    websiteUrl: 'https://www.u-bourgogne.fr',
    crousUrl: 'https://www.crous-bfc.fr',
    campusFranceUrl: 'https://www.campusfrance.org',
    relatedArticles: [
      { slug: 'budget-mensuel-etudiant-etranger-france-2026', title: 'Budget mensuel étudiant étranger 2026' },
      { slug: 'frais-scolarite-universite-france-etudiant-etranger-2026', title: 'Frais de scolarité université France 2026' },
    ],
    thumbnail: '/images/universites/bourgogne.webp',
  },
};

export function getUniversity(slug: string): University | null {
  return UNIVERSITIES[slug] ?? null;
}

export function getAllUniversitySlugs(): string[] {
  return Object.keys(UNIVERSITIES);
}
