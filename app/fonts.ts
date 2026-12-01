// Polices du site, hébergées dans le dépôt (PERF-004) : le build ne télécharge plus rien chez
// Google Fonts, dont les refus intermittents faisaient échouer Vercel et la CI (01/12/2026).
//
// Rendu identique à l'ancien `next/font/google` :
// - fichiers repris octet pour octet du build de production (sous-ensembles Google Fonts,
//   licence SIL Open Font License 1.1, voir app/fonts/README.md) ;
// - une déclaration par alphabet, avec les plages Unicode de Google : le latin est préchargé,
//   le latin étendu (« 2ᵉ », « 1ʳᵉ », noms d'Europe centrale) n'est téléchargé que si un
//   caractère en a besoin ;
// - mêmes graisses, `display: optional` ;
// - polices de secours aux mêmes réglages de métriques, et variables `--font-montserrat`,
//   `--font-bebas`, `--font-dm-sans` composées dans app/globals.css.
//
// `next/font` exige des options écrites en littéraux : d'où les plages répétées.
import localFont from 'next/font/local';

export const montserratLatin = localFont({
  src: [
    { path: './fonts/montserrat-latin.woff2', weight: '400', style: 'normal' },
    { path: './fonts/montserrat-latin.woff2', weight: '600', style: 'normal' },
    { path: './fonts/montserrat-latin.woff2', weight: '700', style: 'normal' },
    { path: './fonts/montserrat-latin.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-montserrat-latin',
  display: 'optional',
  preload: true,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});

export const montserratLatinExt = localFont({
  src: [
    { path: './fonts/montserrat-latin-ext.woff2', weight: '400', style: 'normal' },
    { path: './fonts/montserrat-latin-ext.woff2', weight: '600', style: 'normal' },
    { path: './fonts/montserrat-latin-ext.woff2', weight: '700', style: 'normal' },
    { path: './fonts/montserrat-latin-ext.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-montserrat-latin-ext',
  display: 'optional',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
});

export const bebasNeueLatin = localFont({
  src: [{ path: './fonts/bebas-neue-latin.woff2', weight: '400', style: 'normal' }],
  variable: '--font-bebas-latin',
  display: 'optional',
  preload: true,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});

export const bebasNeueLatinExt = localFont({
  src: [{ path: './fonts/bebas-neue-latin-ext.woff2', weight: '400', style: 'normal' }],
  variable: '--font-bebas-latin-ext',
  display: 'optional',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
});

export const dmSansLatin = localFont({
  src: [
    { path: './fonts/dm-sans-latin.woff2', weight: '300', style: 'normal' },
    { path: './fonts/dm-sans-latin.woff2', weight: '400', style: 'normal' },
    { path: './fonts/dm-sans-latin.woff2', weight: '500', style: 'normal' },
    { path: './fonts/dm-sans-latin.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-dm-sans-latin',
  display: 'optional',
  preload: true,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
});

export const dmSansLatinExt = localFont({
  src: [
    { path: './fonts/dm-sans-latin-ext.woff2', weight: '300', style: 'normal' },
    { path: './fonts/dm-sans-latin-ext.woff2', weight: '400', style: 'normal' },
    { path: './fonts/dm-sans-latin-ext.woff2', weight: '500', style: 'normal' },
    { path: './fonts/dm-sans-latin-ext.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-dm-sans-latin-ext',
  display: 'optional',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
});

/** Classes à poser sur <html> : elles définissent les variables lues par app/globals.css. */
export const fontVariables = [
  montserratLatin.variable,
  montserratLatinExt.variable,
  bebasNeueLatin.variable,
  bebasNeueLatinExt.variable,
  dmSansLatin.variable,
  dmSansLatinExt.variable,
].join(' ');
