// Module de données simple, importable côté serveur et côté client.
// Règle : aucune réponse sans page officielle lue. `source` est affichée sous la réponse.
export const FAQ_ITEMS = [
  {
    q: 'Comment obtenir un visa étudiant pour la France ?',
    short: "Un visa long séjour, demandé avant de partir.",
    a: "Pour des études de plus de 3 mois, tu demandes un visa long séjour valant titre de séjour (VLS-TS) étudiant. Si ton pays utilise la plateforme Études en France, tu commences par ton dossier Campus France, puis tu demandes ton visa. Tu dois aussi justifier 891,80 € de ressources par mois.",
    source: { site: 'Service-public.gouv.fr', date: 'Vérifié le 18 décembre 2026', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2231' },
  },
  {
    q: 'Dois-je valider mon visa après mon arrivée ?',
    short: "Oui, en ligne, dans les 3 mois.",
    a: "Oui. Tu dois valider ton VLS-TS en ligne dans les 3 mois qui suivent ton arrivée en France. La validation coûte 100 €, à payer au moment de la démarche.",
    source: { site: 'Service-public.gouv.fr', date: 'Vérifié le 18 décembre 2026', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2231' },
  },
  {
    q: 'Faut-il passer le TCF ou le DELF ?',
    short: "Ça dépend de ton pays.",
    a: "Cela dépend de ton pays et de ta formation. Pour une première année de licence, tu en es dispensé si le français est la seule langue officielle de ton pays (Sénégal et Côte d'Ivoire, par exemple), si tes études secondaires se sont déroulées surtout en français, ou si tu as déjà un DELF B2 ou un DALF. Au Maroc, en Algérie et en Tunisie, Campus France demande un test, avec ses propres dispenses. Pour les autres niveaux, chaque formation décide.",
    source: { site: 'Notice officielle de la DAP 2027-2028', date: 'Rentrée 2027', url: 'https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2026-10/Notice%20dossier%20blanc%20DAP%202027-2028.pdf' },
  },
  {
    q: "Comment m'inscrire à la Sécurité sociale ?",
    short: "C'est à toi de la demander.",
    a: "Ce n'est pas automatique : c'est toi qui demandes ton affiliation, en ligne, sur etudiant-etranger.ameli.fr. Prépare ton attestation de scolarité, une pièce d'état civil, ton titre de séjour et un RIB.",
    source: { site: 'Ameli.fr', date: 'Page du 19 janvier 2026', url: 'https://www.ameli.fr/assure/droits-demarches/etudes-stages/etudiant/vous-venez-etudier-en-france' },
  },
  {
    q: "Est-ce que j'ai droit à l'APL ?",
    short: "Oui, dans trois cas.",
    a: "Si tu viens d'un pays hors Union européenne, Espace économique européen et Suisse, avec un titre de séjour étudiant, tu peux toucher l'APL dans trois cas seulement : tu as une bourse sur critères sociaux, tu travailles, ou tu es en contrat d'apprentissage ou de professionnalisation.",
    source: { site: 'Service-public.gouv.fr', date: 'Vérifié le 1er juillet 2026', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F12006' },
  },
  {
    q: 'Comment demander un logement Crous ?',
    short: "En ligne, sur le site des Crous.",
    a: "La recherche se fait sur trouverunlogement.lescrous.fr. En 2026, une phase complémentaire a ouvert le 7 juillet, y compris pour les étudiants qui n'ont pas droit au dossier social étudiant (DSE). Nous n'avons pas trouvé de date officielle publiée pour 2027.",
    source: { site: 'Trouverunlogement.lescrous.fr', date: 'Lu le 28 décembre 2026', url: 'https://trouverunlogement.lescrous.fr/' },
  },
  {
    q: 'Combien d’heures puis-je travailler ?',
    short: "964 heures par an au maximum.",
    a: "C'est la limite pour les étudiants étrangers hors Union européenne. Les étudiants algériens suivent une règle différente.",
    source: { site: 'Service-public.gouv.fr', date: 'Vérifié le 27 décembre 2026', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2713' },
  },
];
