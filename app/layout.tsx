import type { Metadata, Viewport } from "next";
import { Montserrat, Bebas_Neue, DM_Sans } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import StarCanvas from "@/components/StarCanvas";
import AssistantWidget from "@/components/AssistantWidget";
import PublicOnly from "@/components/PublicOnly";
import SiteFooter from "@/components/SiteFooter";
import AnalyticsListener from "@/components/AnalyticsListener";
import { SITE_URL, DEFAULT_OPEN_GRAPH, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["400", "600", "700", "900"],
  display: "optional",
  preload: true,
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  variable: "--font-bebas",
  weight: "400",
  display: "optional",
  preload: true,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["300", "400", "500", "600"],
  display: "optional",
  preload: true,
});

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
    "Dalili accompagne les étudiants internationaux à leur arrivée en France : visa, logement, CAF, budget, universités, mentors et démarches simplifiées.",
  keywords: [
    "Dalili",
    "étudiants internationaux France",
    "guide étudiant France",
    "visa étudiant France",
    "application étudiant",
    "CAF CROUS étudiant",
    "mentor étudiant Paris",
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
      className={`${montserrat.variable} ${bebasNeue.variable} ${dmSans.variable}`}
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
        {/* Fixed background — mounted once, shared across all pages, zero re-init cost */}
        <StarCanvas />
        <PublicOnly>
          <Navbar />
        </PublicOnly>
        {children}
        <PublicOnly>
          <SiteFooter />
          <AssistantWidget />
        </PublicOnly>
        <AnalyticsListener />
        <SpeedInsights />
      </body>
      <GoogleAnalytics gaId="G-95T08PB2MV" />
    </html>
  );
}
