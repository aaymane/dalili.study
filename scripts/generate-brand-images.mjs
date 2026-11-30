#!/usr/bin/env node
// Génère les images de marque statiques servies depuis /public :
//   - public/og-image.png  (1200×630) : aperçu de partage par défaut (Open Graph / Twitter)
//   - public/logo.png      (512×512)  : logo raster pour les données structurées (Organization, Article.publisher)
//
// Usage : node scripts/generate-brand-images.mjs
// À relancer uniquement si le logo ou l'identité visuelle changent. Les PNG générés sont versionnés.
// Rendu : moteur de next/og (Satori + resvg) pour l'image OG, @resvg/resvg-js pour le logo.

import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(ROOT, 'package.json'));
const React = require('react');
const { Resvg } = require('@resvg/resvg-js');
const { ImageResponse } = await import(
  path.join(ROOT, 'node_modules/next/dist/compiled/@vercel/og/index.node.js')
);

const h = React.createElement;
const logoSvg = readFileSync(path.join(ROOT, 'public/images/logo-dalili.svg'), 'utf8');
const logoDataUri = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`;

// Palette de la marque (cf. app/layout.tsx et opengraph-image des articles).
const BG = '#010510';
const ACCENT = '#4d8fff';
const ACCENT_RGB = '77,143,255';

// ── logo.png ───────────────────────────────────────────────────────
{
  const resvg = new Resvg(logoSvg, { fitTo: { mode: 'width', value: 448 }, background: 'rgba(255,255,255,0)' });
  const mark = resvg.render();
  // Pose le logo centré sur un carré blanc de 512 px (lisible sur fond clair, format attendu par Google).
  const pad = (512 - mark.width) / 2;
  const padY = (512 - mark.height) / 2;
  const square = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="#ffffff"/>
    <image x="${pad}" y="${padY}" width="${mark.width}" height="${mark.height}" href="data:image/png;base64,${Buffer.from(mark.asPng()).toString('base64')}"/>
  </svg>`;
  const png = new Resvg(square).render().asPng();
  writeFileSync(path.join(ROOT, 'public/logo.png'), png);
  console.log(`public/logo.png — ${png.length} octets`);
}

// ── og-image.png ───────────────────────────────────────────────────
{
  const grid = (backgroundImage, backgroundSize) => h('div', {
    style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', backgroundImage, backgroundSize },
  });

  const tree = h('div', {
    style: {
      display: 'flex', flexDirection: 'column', width: '100%', height: '100%',
      background: BG, padding: '56px 72px 52px', position: 'relative', overflow: 'hidden',
    },
  },
    h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex',
      background: `radial-gradient(ellipse at 18% 55%, rgba(${ACCENT_RGB},0.22) 0%, transparent 62%)` } }),
    grid('linear-gradient(180deg, rgba(255,255,255,0.025) 1px, transparent 1px)', '1px 72px'),
    grid('linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)', '72px 1px'),
    h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, display: 'flex',
      background: `linear-gradient(90deg, transparent 0%, ${ACCENT} 35%, rgba(255,255,255,0.6) 50%, ${ACCENT} 65%, transparent 100%)` } }),

    // Marque
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 18 } },
      h('img', { src: logoDataUri, width: 64, height: 65 }),
      h('span', { style: { fontSize: 34, fontWeight: 900, color: '#ffffff', letterSpacing: '0.18em' } }, 'DALILI'),
    ),

    // Promesse
    h('div', { style: { display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'center' } },
      h('div', { style: { display: 'flex', fontSize: 64, fontWeight: 800, color: '#ffffff', lineHeight: 1.12, letterSpacing: '-0.015em', maxWidth: 980 } },
        'Le guide des étudiants internationaux en France'),
      h('div', { style: { display: 'flex', marginTop: 28, fontSize: 26, color: 'rgba(255,255,255,0.62)', lineHeight: 1.45, maxWidth: 960 } },
        'Campus France, visa, compte bloqué, logement, CAF, budget : des guides par pays, vérifiés sur les sources officielles, et un assistant en français, arabe et darija.'),
    ),

    // Pied
    h('div', { style: { height: 1, background: 'rgba(255,255,255,0.08)', marginBottom: 24, display: 'flex' } }),
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
      h('span', { style: { fontSize: 20, fontWeight: 500, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.04em' } }, 'dalili.study'),
      h('span', { style: { fontSize: 20, fontWeight: 500, color: `rgba(${ACCENT_RGB},0.8)`, letterSpacing: '0.06em' } },
        'Maroc · Algérie · Tunisie · Sénégal · Cameroun · Côte d’Ivoire'),
    ),
  );

  const res = new ImageResponse(tree, { width: 1200, height: 630 });
  const png = Buffer.from(await res.arrayBuffer());
  writeFileSync(path.join(ROOT, 'public/og-image.png'), png);
  console.log(`public/og-image.png — ${png.length} octets`);
}
