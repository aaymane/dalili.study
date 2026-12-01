// node --test scripts/content-contract.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { check, SHAPES, checkCampusFranceDates, checkReferences, checkBaseline, addDays } from './lib/content-contract.mjs';

const official = (overrides = {}) => ({
  campaign: 'rentree-2027', label: 'rentrée de septembre 2027', verifiedAt: '2026-11-30', opening: '2026-10-01',
  arrivalWindow: { from: '2027-08-15', to: '2027-09-30' },
  national: { dap: '2026-12-15', institutionsAnswer: '2027-04-30', studentChoice: '2027-05-31', sourceUrl: 'https://x' },
  countries: {
    MA: { status: 'official', dap: '2026-12-15', dapNote: null, other: '2026-12-15', otherNote: null, interview: null, fee: null, notes: [], sourceUrl: 'u', otherSourceUrl: 'u' },
    DZ: { status: 'official', dap: '2026-12-15', dapNote: null, other: '2026-12-22', otherNote: null, interview: '2027-03-15', fee: null, notes: [], sourceUrl: 'u', otherSourceUrl: 'u' },
    TN: { status: 'official', dap: '2026-12-11', dapNote: null, other: '2026-12-18', otherNote: null, interview: '2027-03-15', fee: '400 TND', notes: [], sourceUrl: 'u', otherSourceUrl: 'u' },
    SN: { status: 'official', dap: '2026-12-15', dapNote: null, other: '2026-12-15', otherNote: null, interview: null, fee: null, notes: [], sourceUrl: 'u', otherSourceUrl: 'u' },
    LB: { status: 'official', dap: '2026-12-15', dapNote: null, other: '2027-01-31', otherNote: null, interview: null, fee: '320 €', notes: [], sourceUrl: 'u', otherSourceUrl: 'u' },
    CI: { status: 'unpublished', sourceUrl: 'u' },
    CM: { status: 'official', dap: '2026-12-15', dapNote: null, other: '2027-02-01', otherNote: null, interview: '2027-03-01', fee: null, notes: [], sourceUrl: 'u', otherSourceUrl: 'u' },
  },
  note: 'n',
  ...overrides,
});
const journey = (cfOffset, extra = {}) => ({
  steps: [
    { id: 'tcf', offsetDays: -340 }, { id: 'ecole', offsetDays: -325 }, { id: 'documents', offsetDays: -315 },
    { id: 'campus-france', offsetDays: cfOffset, official: official(extra) },
  ],
});

test('addDays', () => {
  assert.equal(addDays('2027-09-01', -300), '2026-11-05');
  assert.equal(addDays('2027-09-30', -300), '2026-12-04');
});

test('dates Campus France : -300 respecte toutes les dates limites (fenêtre 15/08 → 30/09/2027)', () => {
  const errors = [], warnings = [];
  checkCampusFranceDates(journey(-300), errors, warnings, '2026-12-01');
  assert.deepEqual(errors, []);
});

test('dates Campus France : l’ancien décalage -210 est refusé (étape au 03/02/2027 pour une arrivée au 01/09)', () => {
  const errors = [];
  checkCampusFranceDates(journey(-210), errors, [], '2026-12-01');
  assert.ok(errors.some(e => e.includes('après la date limite dap TN (2026-12-11)')), errors.join('\n'));
});

test('dates Campus France : une étape avant l’ouverture de la plateforme est refusée', () => {
  const errors = [];
  checkCampusFranceDates(journey(-330), errors, [], '2026-12-01');
  assert.ok(errors.some(e => e.includes("avant l'ouverture")), errors.join('\n'));
});

test('dates Campus France : une étape de préparation après le dossier est refusée', () => {
  const j = journey(-300);
  j.steps[0].offsetDays = -200;
  const errors = [];
  checkCampusFranceDates(j, errors, [], '2026-12-01');
  assert.ok(errors.some(e => e.startsWith('journey.tcf')));
});

test('dates Campus France : pays manquant ou publié sans date → erreur ; campagne finie → avertissement', () => {
  const o = official();
  delete o.countries.CI;
  o.countries.SN = { ...o.countries.SN, dap: null, other: null };
  const errors = [], warnings = [];
  checkCampusFranceDates({ steps: [{ id: 'tcf', offsetDays: -340 }, { id: 'ecole', offsetDays: -325 }, { id: 'documents', offsetDays: -315 }, { id: 'campus-france', offsetDays: -300, official: o }] }, errors, warnings, '2027-06-15');
  assert.ok(errors.some(e => e.includes('countries.CI')));
  assert.ok(errors.some(e => e.includes('countries.SN')));
  assert.ok(warnings.some(w => w.includes('terminée')));
});

test('formes : un champ renommé ou de mauvais type est détecté', () => {
  const errors = [];
  check({ code: 'MA', slug: 'maroc', label: 'Maroc', flag: '🇲🇦', defaultCity: 'Casablanca', countryPage: '/pays/x', tcfRequired: 'oui', specificGuides: 3 }, SHAPES.country, 'c', errors);
  assert.deepEqual(errors, ['c.tcfRequired : attendu boolean, reçu string']);
  const errors2 = [];
  check({ type: 'callout', tone: 'danger', text: 't' }, SHAPES.guideBlock, 'b', errors2);
  assert.equal(errors2.length, 1);
});

test('références : chiffre ou guide introuvable', () => {
  const errors = [];
  checkReferences({
    journey: { steps: [{ id: 'visa', guides: { default: ['absent'] }, figures: [{ kind: 'figure', id: 'nope', label: 'x' }] }], safety: { guide: 'g', stepIds: ['visa'] } },
    figures: { verified: {}, pending: {} },
    manifest: { guides: [{ slug: 'g' }] },
    glossary: [{ term: 'CAF', stepId: 'caf' }],
  }, errors);
  assert.equal(errors.length, 3);
});

test('référence : une clé retirée est refusée, un ajout est accepté', () => {
  const errors = [];
  checkBaseline({ stepIds: ['a', 'c'], figureKeys: ['x', 'y'] }, { stepIds: ['a', 'b'], figureKeys: ['x'] }, errors);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /stepIds : 1 clé\(s\) retirée\(s\).*b/);
});
