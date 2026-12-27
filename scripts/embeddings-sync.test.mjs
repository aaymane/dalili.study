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

// ── Métadonnées et calendrier (sprint 5) ──
import fs from 'node:fs';
import { metadataPatch, expandCalendarComponents, formatDateFr } from './lib/embeddings-sync.mjs';

test('métadonnées : un titre ou une ancre périmés donnent une mise à jour sans recalcul du vecteur', () => {
  const plan = planPageSync(
    [{ ...chunk('A', 'a1'), title: 'Nouveau titre', url: '/blog/x#points-cles', category: 'Visa', cluster: null, updated_date: '2026-12-01' }],
    [{ ...row('1', 'A', 'a1'), title: 'Ancien titre', url: '/blog/x#points-clés-vérifiés', category: 'Visa', cluster: null, updated_date: '2026-07-24' }],
    seq(),
  );
  assert.equal(plan.unchanged, 1);
  assert.equal(plan.updates.length, 0);
  assert.deepEqual(plan.metaUpdates, [{ id: '1', heading: 'A', patch: { title: 'Nouveau titre', url: '/blog/x#points-cles', updated_date: '2026-12-01' } }]);
});

test('métadonnées : rien à faire quand tout est à jour (dates Date ou texte)', () => {
  assert.equal(metadataPatch({ title: 'T', updated_date: new Date('2026-12-01T00:00:00Z') }, { title: 'T', updated_date: '2026-12-01' }), null);
});

test('calendrier : les composants deviennent du texte avec les dates officielles', () => {
  // Dates lues dans la source unique : une prolongation annoncée par un bureau ne casse pas le test.
  const cal = JSON.parse(fs.readFileSync(new URL('../lib/data/campus-france-calendar.json', import.meta.url), 'utf8'));
  const day = (key, field) => formatDateFr(cal.countries.find(c => c.key === key)[field]);
  const box = expandCalendarComponents('Intro\n\n<CampusFranceDeadlines country="tunisie" />\n\n## Suite', cal);
  assert.match(box, /Dates limites Campus France Tunisie/);
  for (const field of ['dapDeadline', 'otherDeadline', 'interview']) assert.ok(box.includes(day('tunisie', field)), `tunisie.${field} absent`);
  assert.match(box, /Sousse/);
  assert.doesNotMatch(box, /<CampusFranceDeadlines/);
  const table = expandCalendarComponents('<CampusFranceCalendar />', cal);
  const algerie = table.split('\n').find(l => l.includes('Algérie : '));
  assert.ok(algerie.includes(`Licence 1 (DAP) jusqu'au ${day('algerie', 'dapDeadline')}`));
  assert.match(algerie, new RegExp(`autres niveaux[^\\n]*${day('algerie', 'otherDeadline')}`));
  assert.match(table, /Côte d'Ivoire : calendrier rentrée de septembre 2027 non publié/);
  assert.match(table, /31 mai 2027/);
  assert.equal(expandCalendarComponents('<CampusFranceDeadlines country="inconnu" />', cal), '<CampusFranceDeadlines country="inconnu" />');
});

test('frais Campus France : montant, moyen et date de paiement de chaque pays deviennent du texte', () => {
  const cal = JSON.parse(fs.readFileSync(new URL('../lib/data/campus-france-calendar.json', import.meta.url), 'utf8'));
  const text = expandCalendarComponents('<CampusFranceFees />', cal);
  assert.doesNotMatch(text, /<CampusFranceFees|undefined/);
  for (const c of cal.countries) {
    const line = text.split('\n').find(l => l.startsWith(`- ${c.label} : `));
    assert.ok(line?.includes(c.payment.amount) && line.includes(c.payment.how), `${c.key} absent`);
    if (c.payment.payBy) assert.ok(line.includes(formatDateFr(c.payment.payBy)));
    // Le montant court du tableau des dates et le détail du paiement ne doivent jamais diverger.
    if (c.fee) assert.equal(c.fee, c.payment.amount);
  }
});
