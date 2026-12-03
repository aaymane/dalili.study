import fs from 'node:fs';

// PERF-003 (01/12/2026) : les miniatures d'articles sont passées de PNG à WebP. Les anciennes
// adresses .png (données structurées déjà indexées, partages) redirigent vers le .webp de même
// nom. La liste vient des WebP présents : un PNG qui existe encore n'est jamais redirigé.
const BLOG_WEBP_REDIRECTS = fs
  .readdirSync(new URL('./public/images/blog/', import.meta.url))
  .filter(f => f.endsWith('.webp') && !fs.existsSync(new URL(`./public/images/blog/${f.replace(/\.webp$/, '.png')}`, import.meta.url)))
  .map(f => ({
    source: `/images/blog/${f.replace(/\.webp$/, '.png')}`,
    destination: `/images/blog/${f}`,
    permanent: true,
  }));

// Miniature de l'ancien article fusionné le 04/07/2026 dans visa-etudiant-france-senegal-2026
// (redirection de page dans vercel.json) : fichier supprimé le 02/12/2026, anciens partages
// renvoyés vers la miniature actuelle de l'article.
const RETIRED_BLOG_IMAGES = [
  { source: '/images/blog/visa-etudiant-france-senegal-procedure.png', destination: '/images/blog/senegal-visa.webp', permanent: true },
];

/** @type {import('next').NextConfig} */
// Guides fusionnés (frontmatter `mergedInto`) : redirection permanente vers le guide conservé.
// L'API de contenu continue de servir l'ancien slug pour l'app (docs/seo/ECOSYSTEM-WEB-APP.md §6).
const MERGED_POSTS = [
  // GRO-006 (03/12/2026) : vue d'ensemble de 632 mots, jamais indexée, fusionnée dans le guide ameli / carte Vitale.
  { source: '/blog/securite-sociale-etudiante-france-inscription', destination: '/blog/carte-vitale-etudiant-etranger-guide', permanent: true },
];

const nextConfig = {
  async redirects() {
    return [...BLOG_WEBP_REDIRECTS, ...RETIRED_BLOG_IMAGES, ...MERGED_POSTS];
  },
  poweredByHeader: false,
  compress: true,
  // Default (60s) is too short for this build machine to collect page data
  // across 100+ blog posts + university/city pages — raise the ceiling rather
  // than have `next build` abort mid-collection.
  staticPageGenerationTimeout: 300,

  experimental: {
    serverComponentsExternalPackages: ['@react-pdf/renderer', '@resvg/resvg-js'],
    optimizeCss: true,
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },

  compiler: {
    // console.error est conservé pour voir les erreurs serveur dans les journaux Vercel ; côté serveur,
    // il ne passe que par lib/log.ts, qui n'écrit aucune donnée personnelle (DATA-002, 02/12/2026).
    removeConsole: { exclude: ['error'] },
  },

  images: {
    // AVIF first (40% smaller than WebP), fallback WebP
    formats: ['image/avif', 'image/webp'],
    // Cache optimized images 60 days
    minimumCacheTTL: 5184000,
    // Only generate sizes we actually use
    deviceSizes: [640, 828, 1080, 1200, 1920],
    imageSizes: [320, 480, 640, 800],
    // No domains needed (local /public only)
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
