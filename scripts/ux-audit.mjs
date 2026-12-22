// Audit de l'expérience réelle dans Chrome, en mobile (390×844) et ordinateur (1440×900) :
// débordement horizontal, erreurs console, requêtes en échec, accessibilité (axe-core, WCAG A/AA),
// LCP, CLS, poids JavaScript, cibles tactiles trop petites, textes trop petits, captures d'écran.
//
// Usage : node scripts/ux-audit.mjs [--base http://localhost:3000] [--out dossier] [--only /blog,/villes] [--view mobile|desktop] [--full]
// Lecture seule : aucune saisie, aucun formulaire envoyé, mesure d'audience jamais acceptée.
// Google Chrome doit être installé (canal « chrome » de Playwright, profil temporaire).

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : fallback; };
const BASE = arg('base', 'http://localhost:3000').replace(/\/$/, '');
const OUT = arg('out', '');
const FULL = process.argv.includes('--full');
const ONLY = arg('only', '');
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const PAGES = ONLY ? ONLY.split(',') : [
  '/', '/blog', '/blog/campus-france-calendrier-2026-2027', '/blog/compte-bloque-visa-etudiant-france-guide',
  '/blog/medecine-france-etudiant-etranger-guide-complet', '/pays', '/pays/etudier-en-france-depuis-tunisie',
  '/pays/etudier-en-france-depuis-algerie', '/villes', '/villes/etudier-a-lyon', '/universites', '/universites/sorbonne-universite',
  '/calendrier', '/simulateur', '/comparer', '/checklist', '/assistant', '/faq/campus-france', '/partenaires',
  '/a-propos', '/stats', '/contact', '/confidentialite', '/page-inexistante',
];
const ALL_VIEWS = {
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' },
  desktop: { viewport: { width: 1440, height: 900 } },
};

// --view mobile|desktop : permet de lancer les deux moitiés en parallèle.
const VIEWS = Object.fromEntries(Object.entries(ALL_VIEWS).filter(([k]) => !arg('view', '') || k === arg('view', '')));

const browser = await chromium.launch({ channel: 'chrome' });

async function audit(view, url) {
  const ctx = await browser.newContext({ ...VIEWS[view], locale: 'fr-FR' });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  let js = 0;
  page.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text().slice(0, 160)));
  page.on('pageerror', e => errors.push(`exception : ${String(e).slice(0, 160)}`));
  page.on('response', async r => {
    // Le script de mesure de Vercel n'existe qu'en production.
    if (r.status() >= 400 && !r.url().endsWith(url) && !r.url().includes('/_vercel/')) failed.push(`${r.status()} ${r.url().replace(BASE, '')}`);
    if (r.request().resourceType() === 'script') js += (await r.request().sizes().catch(() => ({ responseBodySize: 0 }))).responseBodySize;
  });
  await page.addInitScript(() => {
    window.__v = { lcp: 0, cls: 0, el: '' };
    new PerformanceObserver(l => { const e = l.getEntries().at(-1); window.__v.lcp = Math.round(e.startTime); window.__v.el = e.element?.tagName ?? ''; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  const res = await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.waitForLoadState('load', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1000);
  const name = `${view}${url === '/' ? '-accueil' : url.replace(/\//g, '-')}`.slice(0, 90);
  if (OUT) await page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: 'jpeg', quality: 70 });
  await page.getByRole('button', { name: 'Refuser' }).click({ timeout: 1500 }).catch(() => {});
  // Défilement complet : déclenche les images et les animations d'apparition.
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } window.scrollTo(0, 0); });
  // Laisse finir les fondus d'apparition : sinon axe mesure un contraste de transition.
  await page.waitForTimeout(1200);
  if (OUT && FULL) await page.screenshot({ path: path.join(OUT, `${name}-page.jpg`), type: 'jpeg', quality: 55, fullPage: true });
  await page.evaluate(AXE);
  const m = await page.evaluate(async () => {
    const vw = document.documentElement.clientWidth;
    const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
    const inScroller = el => { for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };
    const wide = [...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > vw + 2 && visible(el) && !inScroller(el) && getComputedStyle(el).position !== 'fixed').slice(0, 3).map(el => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)}`);
    const taps = [...document.querySelectorAll('a,button,input,select,summary,[role=button]')].filter(el => visible(el) && !el.closest('p,li,td')).filter(el => { const r = el.getBoundingClientRect(); return r.height < 24 || r.width < 24; });
    let tiny = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) { const n = walker.currentNode; if (n.textContent.trim().length > 1 && visible(n.parentElement) && parseFloat(getComputedStyle(n.parentElement).fontSize) < 11) tiny++; }
    const axe = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'], resultTypes: ['violations'] });
    return {
      overflow: document.documentElement.scrollWidth > vw + 1 ? document.documentElement.scrollWidth - vw : 0, wide,
      taps: taps.length, tapEx: taps.slice(0, 3).map(t => (t.innerText || t.getAttribute('aria-label') || t.tagName).trim().slice(0, 24)), tiny,
      axe: axe.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, 12).map(x => ({ el: x.target.join(' ').slice(0, 90), html: x.html.replace(/style="[^"]*"/, '').slice(0, 110), why: (x.any[0]?.data?.contrastRatio && `${x.any[0].data.fgColor} sur ${x.any[0].data.bgColor} = ${x.any[0].data.contrastRatio}`) ?? '' })) })),
      ...window.__v,
    };
  });
  await ctx.close();
  return { view, url, status: res?.status(), js: Math.round(js / 1024), errors: [...new Set(errors)], failed: [...new Set(failed)], ...m };
}

const jobs = Object.keys(VIEWS).flatMap(v => PAGES.map(u => [v, u]));
const rows = [];
if (OUT) fs.mkdirSync(OUT, { recursive: true });
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j; (j = jobs.shift());) rows.push(await audit(...j).catch(e => ({ view: j[0], url: j[1], crash: String(e).slice(0, 200) })));
}));
await browser.close();

rows.sort((a, b) => a.view.localeCompare(b.view) || PAGES.indexOf(a.url) - PAGES.indexOf(b.url));
let blocking = 0;
for (const r of rows) {
  if (r.crash) { blocking++; console.log(`✘ ${r.view} ${r.url} : ${r.crash}`); continue; }
  const axe = r.axe.map(v => `${v.id}×${v.n}`).join(' ');
  if (r.overflow || r.errors.length || r.failed.length || r.axe.length) blocking++;
  console.log(`${r.view.padEnd(7)} ${r.url.padEnd(58)} ${r.status} LCP ${r.lcp} (${r.el}) CLS ${r.cls.toFixed(3)} JS ${r.js} Ko | débord. ${r.overflow}${r.wide.length ? ' ' + r.wide.join(',') : ''} | tactile<24 ${r.taps} | texte<11px ${r.tiny}${axe ? ` | axe ${axe}` : ''}${r.errors.length ? ` | console ${r.errors.join(' ; ')}` : ''}${r.failed.length ? ` | échecs ${r.failed.join(' ; ')}` : ''}`);
}
if (OUT) fs.writeFileSync(path.join(OUT, `audit-${Object.keys(VIEWS).join('-')}.json`), JSON.stringify(rows, null, 1));
console.log(`\n${rows.length} vues, ${blocking} avec au moins un point à traiter.`);
