// Pure planning logic shared by scripts/generate-embeddings.mjs and scripts/embeddings-backup.mjs.
// No I/O here: everything is unit-tested by scripts/embeddings-sync.test.mjs (node --test).

import crypto from 'crypto';

/**
 * Diff one page's freshly parsed chunks against its rows in `content_chunks`.
 *
 * A chunk's identity is (source_type, heading) within its page — the table enforces it with the
 * unique index idx_content_chunks_identity (slug, source_type, heading). The same heading may
 * exist as a section AND as a FAQ question; they are distinct rows and are never swapped.
 *  1. a chunk whose identity AND content_hash match an unclaimed row is unchanged;
 *  2. a remaining chunk reuses the unclaimed row with its identity (update), else is inserted
 *     with a client-generated id, so the inserted ids are known before anything is written;
 *  3. every unclaimed row is deleted.
 * No row id is ever assigned to two chunks, and an update never changes a row's identity, so the
 * upserts cannot hit the unique index. Chunks must be unique per identity (see dedupeChunks).
 *
 * @param {Array<{source_type: string, heading: string, content_hash: string}>} chunks
 * @param {Array<{id: string, source_type: string, heading: string, content_hash: string}>} existing
 * @param {() => string} [newId]
 */
export function planPageSync(chunks, existing, newId = () => crypto.randomUUID()) {
  const byKey = new Map();
  for (const row of existing) {
    const key = identity(row);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(row);
  }
  const claimed = new Set();
  const pending = [];
  let unchanged = 0;

  for (const chunk of chunks) {
    const same = (byKey.get(identity(chunk)) ?? []).find(r => !claimed.has(r.id) && r.content_hash === chunk.content_hash);
    if (same) {
      claimed.add(same.id);
      unchanged++;
    } else {
      pending.push(chunk);
    }
  }

  const updates = [];
  const inserts = [];
  for (const chunk of pending) {
    const reuse = (byKey.get(identity(chunk)) ?? []).find(r => !claimed.has(r.id));
    if (reuse) {
      claimed.add(reuse.id);
      updates.push({ ...chunk, id: reuse.id });
    } else {
      inserts.push({ ...chunk, id: newId() });
    }
  }

  const deletes = existing.filter(r => !claimed.has(r.id));
  return { unchanged, updates, inserts, deletes };
}

/** Identity of a chunk within its page, as enforced by idx_content_chunks_identity. */
export function identity(c) {
  return `${c.source_type}\u0000${c.heading}`;
}

/**
 * Keep the first chunk of each identity. Two chunks with the same identity on one page (e.g. the
 * same FAQ question written twice) cannot both be stored: the second would violate the unique index.
 */
export function dedupeChunks(chunks) {
  const seen = new Set();
  const kept = [];
  const dropped = [];
  for (const c of chunks) {
    const key = identity(c);
    if (seen.has(key)) dropped.push(c);
    else { seen.add(key); kept.push(c); }
  }
  return { kept, dropped };
}

/**
 * What restoring a backup file would do, given the ids currently in the table.
 *  - kind "sync" (written by generate-embeddings before its first write): put back the prior
 *    version of every row it updated or deleted, and delete the rows it inserted.
 *  - kind "full" (embeddings-backup.mjs export): put back every row of the snapshot and delete
 *    every row that is not in it.
 *
 * @param {{kind: 'sync'|'full', rows: Array<{id: string}>, insertedIds?: string[]}} backup
 * @param {Iterable<string>} currentIds
 */
export function planRestore(backup, currentIds) {
  if (backup.kind !== 'sync' && backup.kind !== 'full') throw new Error(`Unknown backup kind: ${backup.kind}`);
  const current = new Set(currentIds);
  const upsertRows = backup.rows;
  let deleteIds;
  if (backup.kind === 'sync') {
    deleteIds = (backup.insertedIds ?? []).filter(id => current.has(id));
  } else {
    const keep = new Set(backup.rows.map(r => r.id));
    deleteIds = [...current].filter(id => !keep.has(id));
  }
  const reinserted = upsertRows.filter(r => !current.has(r.id)).length;
  return { upsertRows, deleteIds, reinserted, rewritten: upsertRows.length - reinserted };
}

/** Split an array into batches of `size`. */
export function batches(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Host of the Supabase URL, recorded in backups so a file is never restored into another project. */
export function supabaseHost(url) {
  return new URL(url).host;
}
