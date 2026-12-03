#!/usr/bin/env node
// Populates Supabase `content_chunks` for the RAG assistant: chunks every
// content/blog/*.mdx, content/villes/*.mdx and content/universites/*.mdx
// into H2 sections + FAQ pairs, embeds each chunk with Voyage AI, and
// upserts. Safe to re-run — unchanged chunks are skipped via content_hash,
// and chunks removed from a page are deleted.
//
// Before its first write, a real run saves the prior version of every row it will update or
// delete, plus the ids it will insert, to .seo-private/embeddings-backups/ (git-ignored).
// `node --env-file=.env.local scripts/embeddings-backup.mjs restore --from=<file>` undoes the run.
//
// Self-contained on purpose, not importing from lib/: lib/blog.ts re-exports
// from './blog-client' without a file extension, which is valid under
// TypeScript's bundler resolution (what Next.js uses) but fails under
// Node's native ESM/TS resolution. Duplicating the small amount of parsing
// logic here avoids that mismatch entirely.
//
// Usage: node --env-file=.env.local scripts/generate-embeddings.mjs [--dry-run] [--only=slug1,slug2] [--backup-dir=dir]
//   --dry-run     parse and diff against the table, print every planned update / insert / delete,
//                 write nothing (read-only on the database, no Voyage call).
//   --only        restrict the run (diff, embeds and deletions) to these page slugs;
//                 every other page's chunks are left untouched.
//   --backup-dir  where the pre-write backup goes (default .seo-private/embeddings-backups).

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import matter from 'gray-matter';
import { createClient } from '@supabase/supabase-js';
import { planPageSync, dedupeChunks, batches, supabaseHost, expandCalendarComponents } from './lib/embeddings-sync.mjs';

const CONTENT_DIR = path.join(process.cwd(), 'content');
// Calendrier Campus France (source unique, partagée avec lib/data/campus-france-calendar.ts) : ses
// composants sont remplacés par leur texte avant le découpage (sinon l'assistant ne voit pas les dates).
const CALENDAR = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'data', 'campus-france-calendar.json'), 'utf8'));
const VOYAGE_EMBED_URL = 'https://api.voyageai.com/v1/embeddings';
const VOYAGE_MODEL = 'voyage-4-lite';
const EMBED_BATCH_SIZE = 16;
const DRY_RUN = process.argv.includes('--dry-run');
const VERBOSE = process.argv.includes('--verbose');
const ONLY_ARG = process.argv.find(a => a.startsWith('--only='));
const ONLY = ONLY_ARG ? new Set(ONLY_ARG.slice('--only='.length).split(',').map(s => s.trim()).filter(Boolean)) : null;
const BACKUP_DIR_ARG = process.argv.find(a => a.startsWith('--backup-dir='));
const BACKUP_DIR = BACKUP_DIR_ARG
  ? path.resolve(BACKUP_DIR_ARG.slice('--backup-dir='.length))
  : path.join(process.cwd(), '.seo-private', 'embeddings-backups');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;
const voyageKey = process.env.VOYAGE_API_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY.');
  console.error('Run with: node --env-file=.env.local scripts/generate-embeddings.mjs');
  process.exit(1);
}
if (!voyageKey) {
  console.error('Missing VOYAGE_API_KEY. Run with: node --env-file=.env.local scripts/generate-embeddings.mjs');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

// ── Voyage embeddings (duplicated from lib/assistant/voyage.ts — see header note) ──

async function embedDocuments(texts) {
  const res = await fetch(VOYAGE_EMBED_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${voyageKey}` },
    body: JSON.stringify({ input: texts, model: VOYAGE_MODEL, input_type: 'document' }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Voyage embeddings request failed (${res.status}): ${body}`);
  }
  const json = await res.json();
  return json.data.sort((a, b) => a.index - b.index).map(d => d.embedding);
}

// ── MDX parsing (mirrors lib/blog.ts's slug/FAQ rules so anchors match the rendered site) ──

function slugifyHeading(text) {
  return text.toLowerCase().replace(/ /g, '-').replace(/[^\wÀ-ɏ-]/g, '');
}

// Villes/universités pages render MDX through rehype-slug, which uses
// github-slugger: lowercase, drop punctuation/symbols (keeping letters incl.
// accents, digits, "-" and "_"), then each space → "-". github-slugger itself
// isn't imported, for the same self-containment reason as above.
function githubSlug(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replace(/ /g, '-');
}

// Villes/universités MDX files have no frontmatter — their display names live
// in lib/cities.ts / lib/universities.ts. Read the `'slug': { … name: '…' }`
// pairs textually rather than importing TypeScript (see header note).
function readNames(libFile) {
  const src = fs.readFileSync(path.join(process.cwd(), 'lib', libFile), 'utf8');
  const names = new Map();
  // name is single-quoted, or double-quoted when it contains an apostrophe ("Université Côte d'Azur").
  const re = /^  '([a-z0-9-]+)': \{\s*\n\s*slug: '[^']*',\s*\n\s*name: (?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/gm;
  let m;
  while ((m = re.exec(src)) !== null) names.set(m[1], (m[2] ?? m[3]).replace(/\\(['"])/g, '$1'));
  return names;
}

function stripMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function extractFaqItems(mdxContent) {
  const lines = mdxContent.split('\n');
  let faqStart = -1;
  let faqEnd = lines.length;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (faqStart === -1 && /^#{2,3}\s+.*faq/i.test(line)) {
      faqStart = i + 1;
    } else if (faqStart !== -1 && /^## [^#]/.test(line)) {
      faqEnd = i;
      break;
    }
  }
  if (faqStart === -1) return [];

  const faqLines = lines.slice(faqStart, faqEnd);
  const items = [];
  let i = 0;

  const isBoldQ = l => /^\*\*(.+[?？])\s*\*\*\s*$/.test(l);
  const isHeadQ = l => /^#{2,3}\s+(.+[?？])\s*$/.test(l);
  const isQuestion = l => isBoldQ(l) || isHeadQ(l);
  const extractQ = l => {
    const bm = l.match(/^\*\*(.+[?？])\s*\*\*\s*$/);
    const hm = l.match(/^#{2,3}\s+(.+[?？])\s*$/);
    return (bm?.[1] ?? hm?.[1] ?? '').trim();
  };

  while (i < faqLines.length) {
    const line = faqLines[i];
    if (!isQuestion(line)) { i++; continue; }
    const questionText = extractQ(line);
    i++;
    const parts = [];
    while (i < faqLines.length) {
      if (isQuestion(faqLines[i])) break;
      const t = faqLines[i].trim();
      if (t) parts.push(t);
      else if (parts.length > 0) break;
      i++;
    }
    if (parts.length > 0) items.push({ question: questionText, answer: stripMarkdown(parts.join(' ')) });
  }
  return items;
}

// Curated fact blocks are the highest-value content for grounding — pull
// them out as their own chunk instead of losing them to JSX stripping.
function extractKeyFacts(body) {
  const match = body.match(/<KeyFacts([\s\S]*?)\/>/);
  if (!match) return { withoutBlock: body, chunk: null };

  const attrs = {};
  const attrRegex = /(\w+)="([^"]*)"/g;
  let m;
  while ((m = attrRegex.exec(match[1])) !== null) attrs[m[1]] = m[2];

  const bullets = Object.keys(attrs)
    .filter(k => k !== 'source')
    .sort()
    .map(k => `- ${attrs[k]}`);

  const withoutBlock = body.replace(match[0], '');
  if (bullets.length === 0) return { withoutBlock, chunk: null };

  const content = bullets.join('\n') + (attrs.source ? `\nSource : ${attrs.source}` : '');
  return { withoutBlock, chunk: { heading: 'Points clés vérifiés', content } };
}

function stripJsx(text) {
  return text
    .replace(/<Callout[^>]*>([\s\S]*?)<\/Callout>/g, '$1')
    .replace(/<[A-Z][A-Za-z]*(?:\s[\s\S]*?)?\/>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitH2Sections(body) {
  const lines = body.split('\n');
  const sections = [{ heading: null, lines: [] }];
  for (const line of lines) {
    const m = line.match(/^## (.+)$/);
    if (m) sections.push({ heading: m[1].trim(), lines: [] });
    else sections[sections.length - 1].lines.push(line);
  }
  return sections;
}

function chunkPost(source, slug, frontmatter, mdxBody) {
  const rawBody = expandCalendarComponents(mdxBody, CALENDAR);
  const { withoutBlock, chunk: keyFactsChunk } = extractKeyFacts(rawBody);
  const cleaned = stripJsx(withoutBlock);
  const faqItems = extractFaqItems(rawBody);
  const sections = splitH2Sections(cleaned);

  // Ancre de chaque extrait dans la page : section → id du H2 ; introduction (avant le premier H2) et
  // FAQ → la page elle-même ; « Points clés » → id stable du composant KeyFacts (#points-cles).
  const raw = [];
  if (keyFactsChunk) raw.push({ heading: keyFactsChunk.heading, content: keyFactsChunk.content, isFaq: false, anchor: 'points-cles' });

  for (const s of sections) {
    const heading = s.heading ?? frontmatter.title;
    if (s.heading && /faq/i.test(s.heading)) continue; // handled via extractFaqItems below
    const content = s.lines.join('\n').trim().replace(/\n{3,}/g, '\n\n');
    if (content.length < 40) continue;
    raw.push({ heading, content, isFaq: false, anchor: s.heading ? source.anchor(s.heading) : null });
  }

  for (const item of faqItems) {
    raw.push({ heading: item.question, content: `${item.question}\n${item.answer}`, isFaq: true });
  }

  return raw.map(c => ({
    source_type: `${source.type}_${c.isFaq ? 'faq' : 'section'}`,
    slug,
    title: frontmatter.title,
    url: c.isFaq || !c.anchor ? `/${source.dir}/${slug}` : `/${source.dir}/${slug}#${c.anchor}`,
    category: frontmatter.category ?? source.category ?? null,
    cluster: frontmatter.cluster ?? null,
    heading: c.heading,
    content: c.content,
    updated_date: frontmatter.updatedDate ?? frontmatter.date ?? null,
    content_hash: crypto.createHash('sha256').update(`${c.heading}\n${c.content}`).digest('hex'),
  }));
}

// ── Main ─────────────────────────────────────────────────────────────────

const cityNames = readNames('cities.ts');
const universityNames = readNames('universities.ts');

// dir = folder under content/ AND the site's URL prefix for that content type.
const SOURCES = [
  { dir: 'blog', type: 'blog', anchor: slugifyHeading, frontmatterFor: fm => fm },
  {
    dir: 'villes',
    type: 'ville',
    category: 'Villes',
    anchor: githubSlug,
    frontmatterFor: (fm, slug) => ({ ...fm, title: cityNames.has(slug) ? `Étudier à ${cityNames.get(slug)}` : null }),
  },
  {
    dir: 'universites',
    type: 'universite',
    category: 'Universités',
    anchor: githubSlug,
    frontmatterFor: (fm, slug) => ({ ...fm, title: universityNames.get(slug) ?? null }),
  },
];

async function main() {
  const pages = [];
  for (const source of SOURCES) {
    const files = fs.readdirSync(path.join(CONTENT_DIR, source.dir)).filter(f => f.endsWith('.mdx'));
    console.log(`Found ${files.length} pages in content/${source.dir}.`);
    for (const filename of files) pages.push({ source, filename });
  }

  const toEmbed = [];
  const toDelete = [];
  const metaUpdates = [];
  const report = [];
  let unchanged = 0;

  if (ONLY) {
    const known = new Set(pages.map(p => p.filename.replace(/\.mdx$/, '')));
    const unknown = [...ONLY].filter(s => !known.has(s));
    if (unknown.length > 0) throw new Error(`--only: no MDX page for ${unknown.join(', ')}`);
    console.log(`Restricted to ${ONLY.size} page(s): ${[...ONLY].join(', ')}`);
  }

  for (const { source, filename } of pages) {
    const slug = filename.replace(/\.mdx$/, '');
    if (ONLY && !ONLY.has(slug)) continue;
    const raw = fs.readFileSync(path.join(CONTENT_DIR, source.dir, filename), 'utf8');
    const parsed = matter(raw);
    const frontmatter = source.frontmatterFor(parsed.data, slug);
    const body = parsed.content;

    // An MDX file with no matching entry in lib/ has no page on the site
    // (generateStaticParams comes from lib/) — indexing it would cite a 404.
    if (!frontmatter.title) {
      console.warn(`Skipping content/${source.dir}/${filename}: no entry in lib/ → no rendered page.`);
      continue;
    }

    // Guide fusionné (frontmatter `mergedInto`) : la page web redirige vers la cible, ses extraits sont supprimés.
    const merged = typeof parsed.data.mergedInto === 'string';
    const { kept: chunks, dropped } = merged ? { kept: [], dropped: [] } : dedupeChunks(chunkPost(source, slug, frontmatter, body));
    for (const d of dropped) console.warn(`Duplicate ${d.source_type} "${d.heading}" in ${slug}: only the first one is indexed.`);

    const { data: existing, error } = await supabase
      .from('content_chunks')
      .select('id, source_type, heading, content_hash, title, url, category, cluster, updated_date')
      .eq('slug', slug);
    if (error) throw error;

    const plan = planPageSync(chunks, existing);
    unchanged += plan.unchanged;
    toEmbed.push(...plan.updates, ...plan.inserts);
    metaUpdates.push(...plan.metaUpdates);
    toDelete.push(...plan.deletes.map(d => ({ ...d, slug })));
    if (plan.updates.length + plan.inserts.length + plan.deletes.length + plan.metaUpdates.length > 0) report.push({ slug, ...plan });
  }

  const nUpdates = report.reduce((n, r) => n + r.updates.length, 0);
  const nInserts = report.reduce((n, r) => n + r.inserts.length, 0);
  console.log(`${unchanged} chunks unchanged, ${toEmbed.length} to (re)embed (${nUpdates} updates, ${nInserts} inserts), ${toDelete.length} stale chunks to delete, ${metaUpdates.length} metadata-only updates (no embedding).`);
  const fieldCounts = {};
  for (const m of metaUpdates) for (const f of Object.keys(m.patch)) fieldCounts[f] = (fieldCounts[f] ?? 0) + 1;
  if (metaUpdates.length) console.log(`  metadata fields: ${Object.entries(fieldCounts).map(([f, n]) => `${f} ×${n}`).join(', ')}`);

  if (DRY_RUN) {
    for (const r of report) {
      console.log(`\n${r.slug}  (~${r.updates.length} +${r.inserts.length} -${r.deletes.length} ≈${r.metaUpdates.length})`);
      for (const c of r.updates) console.log(`  ~ ${c.heading}`);
      for (const c of r.inserts) console.log(`  + ${c.heading}`);
      for (const d of r.deletes) console.log(`  - ${d.heading}`);
      for (const m of r.metaUpdates.slice(0, VERBOSE ? Infinity : 3)) console.log(`  ≈ ${m.heading} — ${Object.entries(m.patch).map(([f, v]) => `${f}: ${v}`).join(' | ').slice(0, 160)}`);
      if (!VERBOSE && r.metaUpdates.length > 3) console.log(`  ≈ … ${r.metaUpdates.length - 3} autres (--verbose)`);
    }
    console.log('\nDry run — nothing written.');
    return;
  }

  if (toEmbed.length === 0 && toDelete.length === 0 && metaUpdates.length === 0) {
    console.log('Nothing to do.');
    return;
  }

  // ── Backup before the first write ──
  // Prior version (embedding included) of every row about to be updated or deleted, and the ids
  // about to be inserted: enough to put the table back exactly as it was, even after a crash
  // halfway through (see scripts/embeddings-backup.mjs restore).
  const insertIds = report.flatMap(r => r.inserts.map(c => c.id));
  const priorIds = [...report.flatMap(r => r.updates.map(c => c.id)), ...toDelete.map(d => d.id), ...metaUpdates.map(m => m.id)];
  const priorRows = [];
  for (const ids of batches(priorIds, 100)) {
    const { data, error } = await supabase.from('content_chunks').select('*').in('id', ids);
    if (error) throw error;
    priorRows.push(...data);
  }
  if (priorRows.length !== priorIds.length) {
    throw new Error(`Backup incomplete: ${priorRows.length}/${priorIds.length} rows read. Nothing written.`);
  }
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(BACKUP_DIR, `content_chunks-sync-${stamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify({
    kind: 'sync',
    createdAt: new Date().toISOString(),
    supabaseHost: supabaseHost(supabaseUrl),
    rows: priorRows,
    insertedIds: insertIds,
    summary: report.map(r => ({ slug: r.slug, updated: r.updates.map(c => c.heading), inserted: r.inserts.map(c => c.heading), deleted: r.deletes.map(d => d.heading), metadata: r.metaUpdates.map(m => m.heading) })),
  }));
  console.log(`Backup written: ${path.relative(process.cwd(), backupFile)} (${priorRows.length} prior rows, ${insertIds.length} ids to insert).`);

  const now = new Date().toISOString();
  const embedBatches = batches(toEmbed, EMBED_BATCH_SIZE);
  for (const [i, batch] of embedBatches.entries()) {
    console.log(`Embedding batch ${i + 1}/${embedBatches.length}...`);
    const embeddings = await embedDocuments(batch.map(c => `${c.heading}\n${c.content}`));

    // Every row carries its id (inserts get a client-generated one, already in the backup).
    const rows = batch.map((c, j) => ({
      id: c.id,
      source_type: c.source_type,
      slug: c.slug,
      title: c.title,
      url: c.url,
      category: c.category,
      cluster: c.cluster,
      heading: c.heading,
      content: c.content,
      updated_date: c.updated_date,
      content_hash: c.content_hash,
      embedding: embeddings[j],
      updated_at: now,
    }));

    const { error } = await supabase.from('content_chunks').upsert(rows, { defaultToNull: false });
    if (error) throw error;
  }

  // Metadata-only updates (title, url, category, cluster, updated_date): no embedding, by id.
  for (const group of batches(metaUpdates, 8)) {
    const results = await Promise.all(group.map(m => supabase.from('content_chunks').update({ ...m.patch, updated_at: now }).eq('id', m.id)));
    const failed = results.find(r => r.error);
    if (failed) throw failed.error;
  }
  if (metaUpdates.length) console.log(`Metadata updated on ${metaUpdates.length} chunks.`);

  // Delete only after the replacements are in, so a failed run never leaves
  // a page with missing sections.
  for (const ids of batches(toDelete.map(d => d.id), 100)) {
    const { error } = await supabase.from('content_chunks').delete().in('id', ids);
    if (error) throw error;
  }

  console.log(`Done. To undo: node --env-file=.env.local scripts/embeddings-backup.mjs restore --from=${path.relative(process.cwd(), backupFile)}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
