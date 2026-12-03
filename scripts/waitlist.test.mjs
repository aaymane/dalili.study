// Tests des fonctions pures de DATA-002 (journal sans donnée personnelle) et DATA-003 (origine conservée).
import test from 'node:test';
import assert from 'node:assert/strict';
import { errorLogEntry, redactLogText } from '../lib/log.ts';
import { applyWaitlistSignup, isTestEmail, mergeSignupMetadata, safeInternalPath, signupVersion, toWaitlistSource } from '../lib/waitlist-metadata.ts';

test('le journal masque les emails et n\'écrit jamais l\'objet complet', () => {
  const pgError = { code: '23502', message: 'null value for user@example.com', details: 'Failing row contains (secret@x.fr, …)' };
  const entry = errorLogEntry(pgError, { recipient: 'user', note: 'envoi à a.b@c.org' });
  assert.equal(entry.code, '23502');
  assert.equal(entry.message, 'null value for [email]');
  assert.equal(entry.note, 'envoi à [email]');
  assert.ok(!JSON.stringify(entry).includes('secret@x.fr'));
  assert.ok(!('details' in entry));
  assert.equal(redactLogText('x'.repeat(500)).length, 300);
  assert.deepEqual(errorLogEntry('RESEND_API_KEY missing'), { message: 'RESEND_API_KEY missing' });
});

test('origine et chemins : liste blanche', () => {
  assert.equal(toWaitlistSource('blog_cta'), 'blog_cta');
  assert.equal(toWaitlistSource('<script>'), 'web');
  assert.equal(toWaitlistSource(undefined), 'web');
  assert.equal(safeInternalPath('/blog/cvec-2026-2027'), '/blog/cvec-2026-2027');
  assert.equal(safeInternalPath('https://evil.example/x'), null);
  assert.equal(safeInternalPath('/calendrier?email=a@b.fr'), null);
});

test('metadata : historique cumulé, clés existantes conservées', () => {
  const first = mergeSignupMetadata({}, { source: 'calendrier', page: '/calendrier', landing: '/blog/campus-france-calendrier-2026-2027', toolData: { pays: 'Maroc' } }, '2026-12-02T10:00:00Z');
  assert.deepEqual(first.sources, ['calendrier']);
  assert.equal(first.signups, 1);
  assert.equal(first.first_landing, '/blog/campus-france-calendrier-2026-2027');
  const second = mergeSignupMetadata({ ...first, note: 'gardée' }, { source: 'simulateur', page: '/simulateur', landing: '/', toolData: { total: 900 } }, '2026-12-03T10:00:00Z');
  assert.deepEqual(second.sources, ['calendrier', 'simulateur']);
  assert.equal(second.signups, 2);
  assert.equal(second.first_landing, '/blog/campus-france-calendrier-2026-2027');
  assert.equal(second.last_landing, '/');
  assert.equal(second.last_source, 'simulateur');
  assert.deepEqual(second.tools, { calendrier: { pays: 'Maroc' }, simulateur: { total: 900 } });
  assert.equal(second.note, 'gardée');
});

// Table `waitlist` en mémoire : chaque lecture cède la main, pour que deux requêtes lisent la même version.
function memoryStore(initial = []) {
  const rows = new Map(initial.map(r => [r.email, structuredClone(r)]));
  const tick = () => new Promise(r => setImmediate(r));
  return {
    rows,
    async insertIfNew(row) { await tick(); if (rows.has(row.email)) return false; rows.set(row.email, structuredClone(row)); return true; },
    async read(email) { await tick(); const r = rows.get(email); return r ? structuredClone({ source: r.source, metadata: r.metadata }) : null; },
    async updateIfVersion(email, version, patch) {
      await tick();
      const r = rows.get(email);
      if (!r || signupVersion(r.metadata) !== version) return false;
      Object.assign(r, structuredClone(patch));
      return true;
    },
  };
}

test('inscriptions simultanées : aucun historique perdu, origine conservée', async () => {
  const store = memoryStore();
  assert.equal(await applyWaitlistSignup(store, 'a@x.fr', { source: 'calendrier', toolData: { pays: 'Maroc' } }, 't1'), 'new');
  const outcomes = await Promise.all([
    applyWaitlistSignup(store, 'a@x.fr', { source: 'simulateur', toolData: { total: 900 } }, 't2'),
    applyWaitlistSignup(store, 'a@x.fr', { source: 'comparateur', toolData: { villes: ['lyon'] } }, 't3'),
    applyWaitlistSignup(store, 'a@x.fr', { source: 'home' }, 't4'),
  ]);
  assert.deepEqual(outcomes, ['existing', 'existing', 'existing']);
  const row = store.rows.get('a@x.fr');
  assert.equal(row.source, 'calendrier');
  assert.deepEqual(row.simulateur_data, { pays: 'Maroc' });
  assert.equal(row.metadata.signups, 4);
  assert.deepEqual([...row.metadata.sources].sort(), ['calendrier', 'comparateur', 'home', 'simulateur']);
  assert.deepEqual(Object.keys(row.metadata.tools).sort(), ['calendrier', 'comparateur', 'simulateur']);
});

test('deux premières inscriptions simultanées : une seule conversion', async () => {
  const store = memoryStore();
  const outcomes = await Promise.all([
    applyWaitlistSignup(store, 'b@x.fr', { source: 'home' }, 't1'),
    applyWaitlistSignup(store, 'b@x.fr', { source: 'blog_cta' }, 't2'),
  ]);
  assert.deepEqual([...outcomes].sort(), ['existing', 'new']);
  assert.equal(store.rows.get('b@x.fr').metadata.signups, 2);
});

test('ligne antérieure à DATA-003 : origine reprise, page d\'entrée non inventée', async () => {
  const store = memoryStore([{ email: 'c@x.fr', source: 'web', simulateur_data: null, metadata: {} }]);
  assert.equal(await applyWaitlistSignup(store, 'c@x.fr', { source: 'calendrier', page: '/calendrier', landing: '/blog/x' }, 't1'), 'existing');
  const m = store.rows.get('c@x.fr').metadata;
  assert.equal(store.rows.get('c@x.fr').source, 'web');
  assert.deepEqual(m.sources, ['web', 'calendrier']);
  assert.equal(m.signups, 2);
  assert.equal(m.first_landing, undefined);
  assert.equal(m.last_landing, '/blog/x');
});

test('inscription de test (alias +…test) : marquée pour être exclue des KPI, seconde inscription sans nouvelle conversion', async () => {
  assert.equal(isTestEmail('prenom+s8test@gmail.com'), true);
  assert.equal(isTestEmail('prenom.test@gmail.com'), false);
  assert.equal(isTestEmail('prenom@gmail.com'), false);
  const store = memoryStore([]);
  assert.equal(await applyWaitlistSignup(store, 'p+s8test@gmail.com', { source: 'calendrier', page: '/calendrier', landing: '/blog/a' }, 't1'), 'new');
  assert.equal(await applyWaitlistSignup(store, 'p+s8test@gmail.com', { source: 'simulateur', page: '/simulateur', landing: '/simulateur' }, 't2'), 'existing');
  const row = store.rows.get('p+s8test@gmail.com');
  assert.equal(row.metadata.test, true);
  assert.equal(row.source, 'calendrier');
  assert.equal(row.metadata.first_landing, '/blog/a');
  assert.deepEqual(row.metadata.sources, ['calendrier', 'simulateur']);
});
