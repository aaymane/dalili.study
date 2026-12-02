import type { Metadata } from 'next';

// Constantes et données structurées partagées par toutes les pages.
// Une seule définition de l'entité Dalili (Organization + WebSite) : les pages y font
// référence par `@id` au lieu de la redéclarer (clarté de l'entité pour Google et les IA).

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';
export const SITE_NAME = 'Dalili';

/** Aperçu de partage par défaut (généré par scripts/generate-brand-images.mjs). */
export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  alt: 'Dalili — le guide des étudiants internationaux en France',
} as const;

/** Open Graph par défaut (layout racine et accueil). Les autres pages déclarent le leur. */
export const DEFAULT_OPEN_GRAPH: NonNullable<Metadata['openGraph']> = {
  title: 'Dalili — Guide des étudiants internationaux en France',
  description:
    "L'application qui accompagne les étudiants internationaux à chaque étape de leur aventure en France.",
  siteName: SITE_NAME,
  locale: 'fr_FR',
  type: 'website',
  images: [{ ...DEFAULT_OG_IMAGE }],
};

/** Logo raster (512×512) exigé par les données structurées Organization / Article.publisher. */
export const LOGO_URL = `${SITE_URL}/logo.png`;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * Profils officiels et actifs uniquement. Au 30/11/2026, les profils déclarés jusque-là
 * (facebook.com/dalili.guide, twitter.com/dalilistudy) n'existaient pas : retirés.
 * Ajouter ici les URL réelles (LinkedIn, Instagram, TikTok, Product Hunt…) quand elles sont confirmées.
 */
export const SAME_AS: readonly string[] = [];

/** Référence à l'entité Dalili, à utiliser dans author / publisher / creator / provider. */
export const organizationRef = { '@id': ORGANIZATION_ID } as const;

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: ['Dalili Study', 'dalili.study'],
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: LOGO_URL, width: 512, height: 512 },
    description:
      'Guide de référence pour les étudiants internationaux qui veulent étudier en France : Campus France, visa, compte bloqué, logement, CAF, budget — documenté sur les sources officielles, avec un assistant en français, arabe et darija.',
    foundingDate: '2025',
    areaServed: ['Maroc', 'Algérie', 'Tunisie', 'Sénégal', "Côte d'Ivoire", 'Cameroun', 'Liban', 'France'],
    knowsAbout: [
      'Visa étudiant France',
      'Campus France — procédure Études en France',
      'Compte bloqué et attestation de ressources',
      'Logement étudiant CROUS',
      'CAF et APL étudiant étranger',
      'Sécurité sociale et Carte Vitale étudiant étranger',
      'TCF et DELF/DALF',
      'Validation du visa OFII',
    ],
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: 'Dalili Study',
    url: SITE_URL,
    inLanguage: 'fr-FR',
    publisher: organizationRef,
  };
}

/** Question-réponse affichée sur la page ET reprise dans le JSON-LD FAQPage (jamais l'un sans l'autre). */
export interface FaqItem {
  question: string;
  answer: string;
}

export function faqPageJsonLd(items: readonly FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
