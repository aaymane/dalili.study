#!/usr/bin/env node
// Snapshot and restore of Supabase `content_chunks` (the assistant's knowledge base).
//
// The Supabase project is on the Free plan: no point-in-time recovery and no self-service backup
// restore. This script is the restore path for the assistant's knowledge base.
//
//   export   Read-only. Writes every row (embedding included) to a JSON file.
//            node --env-file=.env.local scripts/embeddings-backup.mjs export [--out=file]
//
//   restore  Puts the table back as recorded in a backup file. DRY-RUN BY DEFAULT: prints the
//            plan and writes nothing unless --apply is passed.
//            node --env-file=.env.local scripts/embeddings-backup.mjs restore --from=file [--apply]
//            - a "sync" file (written by generate-embeddings.mjs before its first write) undoes
//              that run: prior rows are put back, rows it inserted are deleted;
//            - a "full" file (export) puts back every row and deletes rows that are not in it.
//
// Backups go to .seo-private/embeddings-backups/ (git-ignored): they hold public content and
// embeddings only, never user data.

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { planRestore, batches, supabaseHost } from './lib/embeddings-sync.mjs';

const [command] = process.argv.slice(2);
const arg = (name) => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const APPLY = process.argv.includes('--apply');
const PAGE = 500;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;
if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY. Run with: node --env-file=.env.local scripts/embeddings-backup.mjs …');
  process.exit(1);
}
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
const host = supabaseHost(supabaseUrl);

async function readAll(columns) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from('content_chunks').select(columns).order('id').range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

async function exportAll() {
  const { count, error } = await supabase.from('content_chunks').select('id', { count: 'exact', head: true });
  if (error) throw error;
  const rows = await readAll('*');
  if (rows.length !== count) throw new Error(`Snapshot incomplete: ${rows.length}/${count} rows. File not written.`);
  const missingEmbedding = rows.filter(r => !r.embedding).length;

  const out = arg('out') ?? path.join('.seo-private', 'embeddings-backups', `content_chunks-full-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ kind: 'full', createdAt: new Date().toISOString(), supabaseHost: host, rows }));
  const slugs = new Set(rows.map(r => r.slug)).size;
  console.log(`Snapshot: ${rows.length} rows, ${slugs} pages, ${missingEmbedding} without embedding → ${out} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB)`);
}

async function restore() {
  const from = arg('from');
  if (!from) throw new Error('restore needs --from=<backup file>');
  const backup = JSON.parse(fs.readFileSync(from, 'utf8'));
  if (backup.supabaseHost !== host) {
    throw new Error(`Backup taken on ${backup.supabaseHost}, current project is ${host}: refusing to restore into another project.`);
  }

  const current = await readAll('id');
  const plan = planRestore(backup, current.map(r => r.id));
  console.log(`Backup "${backup.kind}" of ${backup.createdAt} (${backup.rows.length} rows).`);
  console.log(`Plan: rewrite ${plan.rewritten} rows, re-insert ${plan.reinserted} deleted rows, delete ${plan.deleteIds.length} rows. Table now: ${current.length} rows → after: ${current.length + plan.reinserted - plan.deleteIds.length}.`);
  if (backup.summary) {
    for (const s of backup.summary) console.log(`  ${s.slug}: ~${s.updated.length} +${s.inserted.length} -${s.deleted.length} to revert`);
  }

  if (!APPLY) {
    console.log('Dry run — nothing written. Re-run with --apply to restore.');
    return;
  }

  // Delete first: a row absent from the backup may hold the (slug, source_type, heading) identity
  // of a row being put back (unique index idx_content_chunks_identity). Re-running after a crash
  // is safe: deletes of missing ids are no-ops and the upserts are by id.
  for (const ids of batches(plan.deleteIds, 100)) {
    const { error } = await supabase.from('content_chunks').delete().in('id', ids);
    if (error) throw error;
  }
  for (const rows of batches(plan.upsertRows, 100)) {
    const { error } = await supabase.from('content_chunks').upsert(rows, { defaultToNull: false });
    if (error) throw error;
  }
  console.log('Restored.');
}

const commands = { export: exportAll, restore };
if (!commands[command]) {
  console.error('Usage: embeddings-backup.mjs export [--out=file] | restore --from=file [--apply]');
  process.exit(1);
}
commands[command]().catch(err => {
  console.error(err);
  process.exit(1);
});
