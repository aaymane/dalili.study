// Tests des fonctions pures de DATA-002 (journal sans donnée personnelle) et DATA-003 (origine conservée).
import test from 'node:test';
import assert from 'node:assert/strict';
import { errorLogEntry, redactLogText } from '../lib/log.ts';
import { mergeSignupMetadata, safeInternalPath, toWaitlistSource } from '../lib/waitlist-metadata.ts';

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
