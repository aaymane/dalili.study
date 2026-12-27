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
 * An unchanged row whose metadata (title, url, category, cluster, updated_date) differs from the page
 * gets a metadata-only update (`metaUpdates`): no new embedding, the vector does not depend on them.
 * No row id is ever assigned to two chunks, and an update never changes a row's identity, so the
 * upserts cannot hit the unique index. Chunks must be unique per identity (see dedupeChunks).
 *
 * @param {Array<{source_type: string, heading: string, content_hash: string}>} chunks
 * @param {Array<{id: string, source_type: string, heading: string, content_hash: string}>} existing
 * @param {() => string} [newId]
 */
/** Métadonnées d'un extrait qui ne changent pas son vecteur (le vecteur ne dépend que du titre de section et du texte). */
export const METADATA_FIELDS = ['title', 'url', 'category', 'cluster', 'updated_date'];

const normalize = v => (v instanceof Date ? v.toISOString().slice(0, 10) : v ?? null);

/** Champs de métadonnées qui diffèrent entre l'extrait calculé et la ligne en base (null si aucun). */
export function metadataPatch(chunk, row) {
  const patch = {};
  for (const f of METADATA_FIELDS) {
    if (!(f in row)) continue;
    if (normalize(chunk[f]) !== normalize(row[f])) patch[f] = normalize(chunk[f]);
  }
  return Object.keys(patch).length ? patch : null;
}

export function planPageSync(chunks, existing, newId = () => crypto.randomUUID()) {
  const byKey = new Map();
  for (const row of existing) {
    const key = identity(row);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(row);
  }
  const claimed = new Set();
  const pending = [];
  const metaUpdates = [];
  let unchanged = 0;

  for (const chunk of chunks) {
    const same = (byKey.get(identity(chunk)) ?? []).find(r => !claimed.has(r.id) && r.content_hash === chunk.content_hash);
    if (same) {
      claimed.add(same.id);
      unchanged++;
      const patch = metadataPatch(chunk, same);
      if (patch) metaUpdates.push({ id: same.id, heading: chunk.heading, patch });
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
  return { unchanged, updates, inserts, deletes, metaUpdates };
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

// ── Calendrier Campus France rendu par des composants ───────────────────────

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « 15 décembre 2026 » (même règle que lib/data/campus-france-calendar.ts › formatDateFr). */
export function formatDateFr(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d === 1 ? '1er' : d} ${MONTHS[m - 1]} ${y}`;
}

const stripSourcePrefix = label => label.replace(/^Campus France [^—]+— /, '');

function countryLine(c, cal) {
  if (!c.published) return `${c.label} : calendrier ${cal.rentreeLabel} non publié au ${formatDateFr(cal.verifiedAt)}.`;
  const parts = [];
  if (c.dapDeadline) parts.push(`Licence 1 (DAP) jusqu'au ${formatDateFr(c.dapDeadline)}${c.dapNote ? ` (${c.dapNote})` : ''}`);
  if (c.otherDeadline) parts.push(`autres niveaux (L2, L3, Master, écoles) jusqu'au ${formatDateFr(c.otherDeadline)}${c.otherNote ? ` (${c.otherNote})` : ''}`);
  if (c.interview) parts.push(`entretien Campus France au plus tard le ${formatDateFr(c.interview)}`);
  if (c.fee) parts.push(`frais de dossier : ${c.fee}`);
  const notes = c.notes?.length ? ` ${c.notes.join(' ')}` : '';
  return `${c.label} : ${parts.join(' ; ')}.${notes} Source : ${c.sources.map(s => stripSourcePrefix(s.label)).join(', ')} (Campus France ${c.label}).`;
}

function nationalLine(cal) {
  const n = cal.national;
  const earlier = cal.countries.filter(c => c.studentChoice && c.studentChoice < n.studentChoice);
  const exceptions = earlier.length ? ` Au ${earlier.map(c => c.label).join(' et au ')}, le bureau Campus France affiche un choix définitif au ${formatDateFr(earlier[0].studentChoice)} : retenir cette date.` : '';
  return `Dans tous les pays de la procédure, la plateforme Études en France a ouvert le ${formatDateFr(cal.opening)}. Pour la Licence 1 (DAP), le ministère de l'Enseignement supérieur a porté la date nationale au ${formatDateFr(n.dapDeadline)} ; les universités répondent au plus tard le ${formatDateFr(n.institutionsAnswer)} et l'étudiant confirme son choix définitif au plus tard le ${formatDateFr(n.studentChoice)} (sans réponse, la place est considérée comme refusée).${exceptions} Dates relevées sur les sites officiels le ${formatDateFr(cal.verifiedAt)}.`;
}

function paymentLine(c) {
  const p = c.payment;
  const due = p.payBy ? ` Dernier jour pour payer : ${formatDateFr(p.payBy)}${p.payByNote ? ` (${p.payByNote})` : ''}.` : '';
  return `- ${c.label} : ${p.amount}${p.detail ? ` (${p.detail})` : ''}. Comment payer : ${p.how}. Quand payer : ${p.when}.${due}${p.refund ? ` ${p.refund}.` : ''}`;
}

/**
 * Remplace <CampusFranceCalendar /> et <CampusFranceDeadlines country="…" /> par leur texte (mêmes
 * données que l'affichage), pour que l'assistant connaisse les dates limites pays par pays : sans
 * cela, les composants sont retirés avant le découpage et la base ne contient pas ces dates.
 */
export function expandCalendarComponents(body, cal) {
  return body
    .replace(/<CampusFranceFees\s*\/>/g, () =>
      [`Frais de dossier Campus France et moyens de paiement pour la ${cal.rentreeLabel}, pays par pays :`, ...cal.countries.filter(c => c.payment).map(paymentLine), '', `Relevé sur les sites officiels le ${formatDateFr(cal.paymentsVerifiedAt)}.`].join('\n'))
    .replace(/<CampusFranceCalendar\s*\/>/g, () =>
      [`Dates limites Campus France pour la ${cal.rentreeLabel}, pays par pays :`, ...cal.countries.map(c => `- ${countryLine(c, cal)}`), '', nationalLine(cal)].join('\n'))
    .replace(/<CampusFranceDeadlines\s+country="([^"]+)"\s*\/>/g, (whole, key) => {
      const c = cal.countries.find(x => x.key === key);
      if (!c) return whole;
      return `Dates limites Campus France ${c.label} pour la ${cal.rentreeLabel} : ${countryLine(c, cal).replace(/^[^:]+: /, '')} Choix définitif au plus tard le ${formatDateFr(c.studentChoice ?? cal.national.studentChoice)}.`;
    });
}

