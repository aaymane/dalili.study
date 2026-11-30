#!/usr/bin/env node
// Contrôle SEO technique de toutes les URL du sitemap (+ quelques URL hors sitemap).
//
// Usage :
//   node scripts/seo-check.mjs                         # http://localhost:3000 (après `npm run build && npm start`)
//   node scripts/seo-check.mjs --base https://dalili.study
//   node scripts/seo-check.mjs --json rapport.json     # export détaillé
//
// Vérifie, pour chaque page : statut HTTP, title, meta description, canonical auto-référent,
// og:* et twitter:* cohérents, og:image accessible (image/*), un seul H1, JSON-LD parsable,
// au plus un nœud Organization et un nœud WebSite de premier niveau, liens internes présents
// dans le HTML serveur (pages orphelines ou faiblement liées). Sortie ≠ 0 en cas d'erreur.

import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const arg = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const BASE = arg('base', 'http://localhost:3000').replace(/\/$/, '');
const CANONICAL_ORIGIN = 'https://dalili.study';
const JSON_OUT = arg('json', null);
const CONCURRENCY = Number(arg('concurrency', '6'));
// Pages hors sitemap à contrôler aussi (noindex volontaire ou hubs).
const EXTRA_PATHS = ['/pays', '/mentions-legales', '/confidentialite'];
// Pages dont le faible maillage est normal.
const LINK_EXEMPT = new Set(['/mentions-legales', '/confidentialite', '/contact']);
const UA = 'Mozilla/5.0 (compatible; dalili-seo-check/1.0)';
const HOME_TITLE = 'Dalili — Guide des étudiants internationaux en France';

const toBase = (url) => url.replace(CANONICAL_ORIGIN, BASE);
const pathOf = (url) => {
  try {
    const u = new URL(url, CANONICAL_ORIGIN);
    return (u.pathname.replace(/\/$/, '') || '/') ;
  } catch { return null; }
};

const decode = (s) => s
  .replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&#39;/g, "'")
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function metaContent(html, attr, key) {
  const re = new RegExp(`<meta[^>]*${attr}="${key}"[^>]*>`, 'i');
  const tag = html.match(re)?.[0];
  if (!tag) return null;
  const c = tag.match(/content="([^"]*)"/i);
  return c ? decode(c[1]) : null;
}

function topLevelTypes(node, out) {
  if (Array.isArray(node)) { node.forEach((n) => topLevelTypes(n, out)); return; }
  if (!node || typeof node !== 'object') return;
  if (node['@graph']) { topLevelTypes(node['@graph'], out); return; }
  const t = node['@type'];
  (Array.isArray(t) ? t : [t]).filter(Boolean).forEach((x) => out.push(x));
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'manual' });
  const text = res.status === 200 ? await res.text() : '';
  return { status: res.status, location: res.headers.get('location'), text };
}

async function pool(items, worker) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (i < items.length) { const k = i++; out[k] = await worker(items[k], k); }
  }));
  return out;
}

function analyse(path, html) {
  const issues = [];
  const title = decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '').trim();
  const description = metaContent(html, 'name', 'description');
  const robots = metaContent(html, 'name', 'robots') ?? '';
  const noindex = /noindex/i.test(robots);
  const canonicalTag = html.match(/<link[^>]*rel="canonical"[^>]*>/i)?.[0];
  const canonical = canonicalTag?.match(/href="([^"]*)"/i)?.[1] ?? null;
  const og = {
    title: metaContent(html, 'property', 'og:title'),
    description: metaContent(html, 'property', 'og:description'),
    url: metaContent(html, 'property', 'og:url'),
    image: metaContent(html, 'property', 'og:image'),
  };
  const tw = {
    card: metaContent(html, 'name', 'twitter:card'),
    title: metaContent(html, 'name', 'twitter:title'),
    description: metaContent(html, 'name', 'twitter:description'),
    image: metaContent(html, 'name', 'twitter:image'),
  };
  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;

  const types = [];
  let jsonLdErrors = 0;
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { topLevelTypes(JSON.parse(m[1]), types); } catch { jsonLdErrors++; }
  }
  const count = (t) => types.filter((x) => x === t).length;

  const links = new Set();
  for (const m of html.matchAll(/<a\b[^>]*href="([^"#?]*)[^"]*"/gi)) {
    const href = m[1];
    if (href.startsWith('/') && !href.startsWith('//')) links.add(pathOf(href));
    else if (href.startsWith(CANONICAL_ORIGIN)) links.add(pathOf(href));
  }

  if (!title) issues.push('title manquant');
  if (!description && !noindex) issues.push('meta description manquante');
  if (!noindex) {
    if (!canonical) issues.push('canonical manquant');
    else if (pathOf(canonical) !== path) issues.push(`canonical non auto-référent → ${canonical}`);
  } else if (canonical && pathOf(canonical) !== path) {
    issues.push(`canonical (page noindex) → ${canonical}`);
  }
  if (h1 !== 1) issues.push(`${h1} H1`);
  if (!og.image) issues.push('og:image manquant');
  if (!og.title) issues.push('og:title manquant');
  if (og.url && pathOf(og.url) !== path) issues.push(`og:url → ${og.url}`);
  // Défaut visé : un twitter:title hérité de l'accueil sur une autre page (un titre Twitter plus court
  // mais propre à la page reste légitime).
  if (path !== '/' && tw.title && tw.title === HOME_TITLE && og.title !== HOME_TITLE) issues.push(`twitter:title hérité de l'accueil`);
  if (tw.image && og.image && tw.image !== og.image) issues.push('twitter:image ≠ og:image');
  if (jsonLdErrors) issues.push(`${jsonLdErrors} JSON-LD invalide(s)`);
  if (count('Organization') > 1) issues.push(`${count('Organization')} Organization de premier niveau`);
  if (count('WebSite') > 1) issues.push(`${count('WebSite')} WebSite de premier niveau`);

  return { title, titleLength: title.length, description, noindex, canonical, og, tw, h1, types, issues, links: [...links] };
}

async function main() {
  const t0 = Date.now();
  const sm = await fetchText(`${BASE}/sitemap.xml`);
  if (sm.status !== 200) { console.error(`sitemap.xml → ${sm.status}`); process.exit(2); }
  const sitemapPaths = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => pathOf(m[1]));
  const paths = [...new Set([...sitemapPaths, ...EXTRA_PATHS])];

  const pages = await pool(paths, async (path) => {
    const r = await fetchText(`${BASE}${path === '/' ? '/' : path}`);
    if (r.status !== 200) return { path, status: r.status, location: r.location, issues: [`HTTP ${r.status}`], links: [] };
    return { path, status: 200, inSitemap: sitemapPaths.includes(path), ...analyse(path, r.text) };
  });

  // og:image : chaque URL unique est demandée une fois.
  const images = [...new Set(pages.map((p) => p.og?.image).filter(Boolean))];
  const imageStatus = new Map();
  await pool(images, async (img) => {
    // 2 tentatives : un serveur local génère les images OG à la demande et peut saturer.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await fetch(toBase(img), { headers: { 'user-agent': UA } });
        const type = res.headers.get('content-type') ?? '';
        const size = (await res.arrayBuffer()).byteLength;
        imageStatus.set(img, { status: res.status, type, size });
        if (res.status === 200) break;
      } catch (e) { imageStatus.set(img, { status: 0, type: String(e), size: 0 }); }
    }
  });
  for (const p of pages) {
    const s = p.og?.image && imageStatus.get(p.og.image);
    if (s && (s.status !== 200 || !s.type.startsWith('image/'))) p.issues.push(`og:image ${s.status} ${s.type.split(';')[0]}`);
  }

  // Maillage : liens entrants depuis les autres pages (HTML serveur uniquement).
  const inbound = new Map(paths.map((p) => [p, 0]));
  for (const p of pages) for (const l of p.links ?? []) if (l !== p.path && inbound.has(l)) inbound.set(l, inbound.get(l) + 1);
  for (const p of pages) {
    p.inbound = inbound.get(p.path);
    if (p.status === 200 && !p.noindex && !LINK_EXEMPT.has(p.path) && p.path !== '/') {
      if (p.inbound === 0) p.issues.push('orpheline (0 lien entrant dans le HTML serveur)');
    }
  }

  // ── Rapport ──
  const withIssues = pages.filter((p) => p.issues.length);
  const byIssue = new Map();
  for (const p of withIssues) for (const i of p.issues) {
    const key = i.replace(/→ .*/, '→ …').replace(/« .* »/, '« … »').replace(/^\d+ /, 'N ');
    byIssue.set(key, (byIssue.get(key) ?? 0) + 1);
  }
  const weak = pages.filter((p) => p.status === 200 && !p.noindex && p.path !== '/' && !LINK_EXEMPT.has(p.path) && p.inbound > 0 && p.inbound <= 2);

  console.log(`\nSEO check — ${BASE} — ${pages.length} URL (${sitemapPaths.length} dans le sitemap) — ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  console.log(`Statuts : ${[...new Set(pages.map((p) => p.status))].map((s) => `${s}×${pages.filter((p) => p.status === s).length}`).join(', ')}`);
  console.log(`og:image uniques : ${images.length} — en erreur : ${[...imageStatus.values()].filter((s) => s.status !== 200 || !s.type.startsWith('image/')).length}`);
  console.log(`Pages sans problème : ${pages.length - withIssues.length}/${pages.length}`);
  console.log(`Pages faiblement liées (1-2 liens entrants) : ${weak.length}`);
  if (byIssue.size) {
    console.log('\nProblèmes (nombre de pages) :');
    for (const [k, n] of [...byIssue.entries()].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${k}`);
    console.log('\nDétail :');
    for (const p of withIssues) console.log(`  ${p.path}\n      - ${p.issues.join('\n      - ')}`);
  }
  if (weak.length) console.log(`\nFaiblement liées : ${weak.map((p) => `${p.path} (${p.inbound})`).join(', ')}`);

  if (JSON_OUT) {
    writeFileSync(JSON_OUT, JSON.stringify({ base: BASE, date: new Date().toISOString(), pages, images: Object.fromEntries(imageStatus) }, null, 2));
    console.log(`\nExport : ${JSON_OUT}`);
  }
  process.exit(withIssues.length ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
