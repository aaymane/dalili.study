// node --test scripts/embeddings-sync.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { planPageSync, planRestore, dedupeChunks, batches } from './lib/embeddings-sync.mjs';

const seq = () => { let n = 0; return () => `new-${++n}`; };
const chunk = (heading, hash, type = 'blog_section') => ({ source_type: type, heading, content_hash: hash });
const row = (id, heading, hash, type = 'blog_section') => ({ id, source_type: type, heading, content_hash: hash });

test('unchanged, updated, inserted and deleted chunks', () => {
  const plan = planPageSync(
    [chunk('A', 'a1'), chunk('B', 'b2'), chunk('C', 'c1')],
    [row('1', 'A', 'a1'), row('2', 'B', 'b1'), row('3', 'D', 'd1')],
    seq(),
  );
  assert.equal(plan.unchanged, 1);
  assert.deepEqual(plan.updates.map(c => [c.id, c.heading]), [['2', 'B']]);
  assert.deepEqual(plan.inserts.map(c => [c.id, c.heading]), [['new-1', 'C']]);
  assert.deepEqual(plan.deletes.map(r => r.id), ['3']);
});

test('nothing to do when the page is in sync', () => {
  const plan = planPageSync([chunk('A', 'a1')], [row('1', 'A', 'a1')], seq());
  assert.equal(plan.unchanged, 1);
  assert.equal(plan.updates.length + plan.inserts.length + plan.deletes.length, 0);
});

test('same heading as a section and a FAQ question: two distinct rows, never swapped', () => {
  // Real case (apostille page): the H2 "Que veut dire « apostillé » ?" and an old FAQ question with
  // the same text. The FAQ question was reworded, so only the section remains on the page.
  const plan = planPageSync(
    [chunk('Q', 'section-v2', 'blog_section')],
    [row('faq', 'Q', 'faq-v1', 'blog_faq'), row('sec', 'Q', 'section-v1', 'blog_section')],
    seq(),
  );
  assert.deepEqual(plan.updates.map(c => c.id), ['sec']); // the section row, not the FAQ row
  assert.deepEqual(plan.deletes.map(r => r.id), ['faq']);
  assert.equal(plan.inserts.length, 0);
});

test('an update never changes the identity of a row (unique index slug, source_type, heading)', () => {
  const plan = planPageSync(
    [chunk('Q', 'x', 'blog_faq'), chunk('Q', 'y', 'blog_section')],
    [row('1', 'Q', 'old', 'blog_section')],
    seq(),
  );
  assert.deepEqual(plan.updates.map(c => [c.id, c.source_type]), [['1', 'blog_section']]);
  assert.deepEqual(plan.inserts.map(c => c.source_type), ['blog_faq']);
  const ids = [...plan.updates, ...plan.inserts].map(c => c.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('duplicate identities on one page: only the first chunk is kept', () => {
  const { kept, dropped } = dedupeChunks([chunk('Q', 'a', 'blog_faq'), chunk('Q', 'b', 'blog_section'), chunk('Q', 'c', 'blog_faq')]);
  assert.deepEqual(kept.map(c => c.content_hash), ['a', 'b']);
  assert.deepEqual(dropped.map(c => c.content_hash), ['c']);
});

test('restore of a sync backup: prior rows back, inserted rows removed', () => {
  const backup = { kind: 'sync', rows: [{ id: '2' }, { id: '3' }], insertedIds: ['new-1', 'new-2'] };
  // after the run: 3 was deleted, new-1 inserted, new-2 never written (crash before its batch)
  const plan = planRestore(backup, ['1', '2', 'new-1']);
  assert.deepEqual(plan.deleteIds, ['new-1']);
  assert.equal(plan.rewritten, 1);
  assert.equal(plan.reinserted, 1);
});

test('restore of a full snapshot: rows not in the snapshot are deleted', () => {
  const backup = { kind: 'full', rows: [{ id: '1' }, { id: '2' }] };
  const plan = planRestore(backup, ['1', '3']);
  assert.deepEqual(plan.deleteIds, ['3']);
  assert.equal(plan.reinserted, 1);
  assert.equal(plan.rewritten, 1);
});

test('unknown backup kind is refused', () => {
  assert.throws(() => planRestore({ kind: 'other', rows: [] }, []));
});

test('batches', () => {
  assert.deepEqual(batches([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(batches([], 3), []);
});
