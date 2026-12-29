import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import AssistantWidget from "@/components/AssistantWidget";
import AppSignup from '@/components/AppSignup';
import TripDock from "@/components/TripDock";
import PageTransitions from "@/components/PageTransitions";
import { getHomeDeadlines } from "@/lib/home-deadlines";
import PublicOnly from "@/components/PublicOnly";
import SiteFooter from "@/components/SiteFooter";
import AnalyticsListener from "@/components/AnalyticsListener";
import ConsentManager from "@/components/ConsentManager";
import { SITE_URL, DEFAULT_OPEN_GRAPH, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#014DF8",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Dalili — Guide des étudiants internationaux en France",
    template: "%s | Dalili",
  },
  description:
    "Dalili accompagne les étudiants internationaux à leur arrivée en France : visa, logement, CAF, budget, universités et démarches expliquées, avec leurs sources officielles.",
  keywords: [
    "Dalili",
    "étudiants internationaux France",
    "guide étudiant France",
    "visa étudiant France",
    "application étudiant",
    "CAF CROUS étudiant",
    "arrivée France étudiant",
  ],
  authors: [{ name: "Dalili" }],
  creator: "Dalili",
  publisher: "Dalili",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "6051ba04f9f38498",
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
    ],
    apple: [
      { url: '/apple-icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
  },
  // Valeurs par défaut : chaque page indexable déclare ses propres title/description/url/canonical.
  // Pas d'og:url ni de canonical global (ils faisaient pointer les pages sans surcharge vers l'accueil).
  openGraph: { ...DEFAULT_OPEN_GRAPH },
  // Uniquement le type de carte : Next.js complète twitter:title/description/image à partir
  // de l'openGraph de chaque page. (@dalilistudy n'existe pas : retiré.)
  twitter: {
    card: "summary_large_image",
  },
};


export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      className={fontVariables}
    >
      <head>
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        <link rel="preload" href="/images/logo-dalili.svg" as="image" type="image/svg+xml" />
        <link rel="preload" href="/plane-parts/fichier1.webp" as="image" type="image/webp" media="(min-width: 768px)" />
        {/* Critical CSS inline — prevents FOUC before globals.css loads */}
        <style dangerouslySetInnerHTML={{ __html: `*,*::before,*::after{box-sizing:border-box}html{scroll-behavior:auto!important}body{background:#010510;color:#fff;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;overflow-x:hidden}` }} />
      </head>
      <body className="bg-[#010510] text-white antialiased overflow-x-hidden">
        {/* Skip to main content — screen readers & keyboard users */}
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>
        {/* Entité Dalili — déclarée une seule fois pour tout le site (lib/seo.ts) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
        />
        {/* Bandeau de consentement, premier dans l'ordre de tabulation. GA4 n'est chargé qu'après « Accepter »,
            et seulement en production Vercel (VERCEL_ENV, lu au build) : les aperçus de PR et les tests locaux
            affichent le bandeau mais n'envoient rien à la propriété (03/12/2026). */}
        <ConsentManager gaId={process.env.VERCEL_ENV === 'production' ? 'G-95T08PB2MV' : undefined} />
        <PublicOnly>
          <Navbar />
        </PublicOnly>
        {/* Cible unique du lien d'évitement : les pages n'ont pas à poser cet id. */}
        <div id="main-content" tabIndex={-1} style={{ outline: 'none' }}>
          {children}
        </div>
        <PublicOnly>
          <AppSignup />
          <SiteFooter />
          <TripDock deadlines={getHomeDeadlines()} />
          <AssistantWidget />
          <PageTransitions />
        </PublicOnly>
        <AnalyticsListener />
        <SpeedInsights />
      </body>
    </html>
  );
}
