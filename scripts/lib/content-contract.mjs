// Contrat de l'API de contenu (/api/content/v1/*) lue par l'application mobile Dalili.
// Miroir des types de dalili-app/src/data/content.ts : si une forme change ici, l'app casse.
// Règles (docs/seo/ECOSYSTEM-WEB-APP.md §6) : on AJOUTE des champs ou des clés, on n'en renomme
// ni n'en supprime jamais. Fonctions pures, testées par scripts/content-contract.test.mjs.

export const COUNTRY_CODES = ['MA', 'DZ', 'TN', 'SN', 'LB', 'CI', 'CM'];
const PHASES = ['before', 'arrival', 'first_months'];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// ── Petit validateur de formes ───────────────────────────────────────────────

function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

/** Vérifie `value` contre `shape` et pousse les écarts dans `errors` (chemin + attendu + reçu). */
export function check(value, shape, path, errors) {
  if (typeof shape === 'string') {
    const optional = shape.endsWith('?');
    const alternatives = shape.replace(/\?$/, '').split('|');
    if (value === undefined) {
      if (!optional) errors.push(`${path} : manquant (attendu ${shape})`);
      return;
    }
    const ok = alternatives.some(t => (t === 'date' ? typeof value === 'string' && ISO_DATE.test(value) : typeOf(value) === t));
    if (!ok) errors.push(`${path} : attendu ${shape}, reçu ${typeOf(value)}`);
    return;
  }
  if (shape.$enum) {
    if (value === undefined && shape.optional) return;
    if (!shape.$enum.includes(value)) errors.push(`${path} : valeur ${JSON.stringify(value)} hors de ${shape.$enum.join('|')}`);
    return;
  }
  if (shape.$array) {
    if (value === undefined && shape.optional) return;
    if (!Array.isArray(value)) return void errors.push(`${path} : attendu un tableau, reçu ${typeOf(value)}`);
    value.forEach((item, i) => check(item, shape.$array, `${path}[${i}]`, errors));
    return;
  }
  if (shape.$record) {
    if (typeOf(value) !== 'object') return void errors.push(`${path} : attendu un objet, reçu ${typeOf(value)}`);
    for (const [k, v] of Object.entries(value)) check(v, shape.$record, `${path}.${k}`, errors);
    return;
  }
  if (shape.$tuple) {
    if (!Array.isArray(value) || value.length !== shape.$tuple.length) return void errors.push(`${path} : attendu un tuple de ${shape.$tuple.length}`);
    value.forEach((item, i) => check(item, shape.$tuple[i], `${path}[${i}]`, errors));
    return;
  }
  if (shape.$union) {
    const attempts = shape.$union.map(s => { const e = []; check(value, s, path, e); return e; });
    if (!attempts.some(e => e.length === 0)) errors.push(`${path} : ne correspond à aucune forme attendue (${attempts.map(e => e[0]).join(' / ')})`);
    return;
  }
  if (shape.$optional) {
    if (value === undefined) return;
    return check(value, shape.$optional, path, errors);
  }
  if (typeOf(value) !== 'object') return void errors.push(`${path} : attendu un objet, reçu ${typeOf(value)}`);
  for (const [k, s] of Object.entries(shape)) check(value[k], s, `${path}.${k}`, errors);
}

// ── Formes (miroir de dalili-app/src/data/content.ts) ────────────────────────

const country = { $enum: COUNTRY_CODES };
const tier = { value: 'number', unit: 'string', validFrom: 'date', validUntil: 'date?', source: 'string', sourceLabel: 'string' };

export const SHAPES = {
  guideSummary: {
    slug: 'string', title: 'string', description: 'string', excerpt: 'string', category: 'string', cluster: 'string|null',
    countries: { $array: country }, date: 'string', updatedDate: 'string', readTime: 'string', url: 'string',
  },
  guideBlock: {
    $union: [
      { type: { $enum: ['h2', 'h3'] }, text: 'string', id: 'string' },
      { type: { $enum: ['p'] }, text: 'string' },
      { type: { $enum: ['list'] }, ordered: 'boolean', items: { $array: 'string' } },
      { type: { $enum: ['table'] }, header: { $array: 'string' }, rows: { $array: { $array: 'string' } } },
      { type: { $enum: ['callout'] }, tone: { $enum: ['info', 'warning'] }, text: 'string' },
    ],
  },
  figureRef: { kind: { $enum: ['figure', 'pending'] }, id: 'string', label: 'string', countries: { $optional: { $array: country } } },
  journeyStep: {
    id: 'string', phase: { $enum: PHASES }, offsetDays: 'number', icon: 'string', tags: { $array: 'string' },
    title: 'string', window: 'string', oneLiner: 'string', why: 'string', minutes: 'number', brief: 'string?',
    howTo: { $array: { title: 'string', detail: 'string' } }, needs: { $optional: { $array: 'string' } },
    action: { label: 'string', url: 'string?' }, terms: { $optional: { $array: 'string' } },
    guides: { default: { $array: 'string' } }, figures: { $optional: { $array: null } }, countries: { $optional: { $array: country } },
    reviewed: 'boolean',
  },
  city: {
    slug: 'string', id: 'string', name: 'string', region: 'string', tagline: 'string', students: 'number',
    monthlyBudget: { min: 'number', max: 'number' },
    rent: { $union: ['null', { crous: { $tuple: ['number', 'number'] }, coloc: { $tuple: ['number', 'number'] }, studio: { $tuple: ['number', 'number'] }, habitant: { $tuple: ['number', 'number'] } }] },
    transport: 'number|null', food: 'number|null',
    links: { crous: 'string', prefecture: 'string', transport: 'string', caf: 'string' }, url: 'string',
  },
  country: { code: country, slug: 'string', label: 'string', flag: 'string', defaultCity: 'string', countryPage: 'string', tcfRequired: 'boolean', specificGuides: 'number' },
  term: { term: 'string', full: 'string?', simple: 'string', example: 'string?', stepId: 'string?' },
};
SHAPES.journeyStep.figures = { $optional: { $array: SHAPES.figureRef } };
SHAPES.guide = {
  ...SHAPES.guideSummary,
  summary: 'string',
  keyFacts: { $union: ['null', { facts: { $array: 'string' }, source: 'string|null' }] },
  documents: { $array: 'string' },
  faq: { $array: { question: 'string', answer: 'string' } },
  sources: { $array: { label: 'string', url: 'string' } },
  blocks: { $array: SHAPES.guideBlock },
};
SHAPES.manifest = {
  version: 'number', generatedAt: 'string', journeyVersion: 'string',
  counts: { guides: 'number', cities: 'number', countries: 'number' },
  guides: { $array: SHAPES.guideSummary },
};
SHAPES.journey = {
  version: 'string', steps: { $array: SHAPES.journeyStep },
  safety: { title: 'string', oneLiner: 'string', guide: 'string', stepIds: { $array: 'string' } },
};
SHAPES.figures = {
  generatedAt: 'string',
  verified: { $record: { id: 'string', label: 'string', status: { $enum: ['verified'] }, current: tier, display: 'string', tiers: { $array: tier } } },
  pending: { $record: { id: 'string', label: 'string', status: { $enum: ['to_verify'] }, candidates: { $array: { value: 'number', unit: 'string', seenIn: 'string' } }, checkAt: 'string' } },
};
const range = { $tuple: ['number', 'number'] };
SHAPES.tools = {
  budget: {
    cities: { $array: { slug: 'string', name: 'string', crous: range, coloc: range, studio: range, habitant: range, transport: 'number', food: 'number' } },
    aplEstimate: { $record: { min: 'number', max: 'number' } },
    aplEligible: { $array: 'string' }, situations: { $array: 'string' },
    fixedMonthly: { phone: 'number', misc: 'number' },
    savings: { ruMeals: 'number', transportRate: 'number', css: 'number' },
    tuitionAnnual: { $record: 'number' }, cvec: 'number',
    cases: { $array: { input: { city: 'string', housing: 'string', level: 'string', monthlyTuition: 'boolean', situation: 'string' }, expected: 'object|null' } },
  },
};
// Champ ajouté le 01/12/2026 à l'étape `campus-france` (ignoré par les anciennes versions de l'app).
SHAPES.campusFranceOfficial = {
  campaign: 'string', label: 'string', verifiedAt: 'date', opening: 'date',
  arrivalWindow: { from: 'date', to: 'date' },
  national: { dap: 'date', institutionsAnswer: 'date', studentChoice: 'date', sourceUrl: 'string' },
  countries: {
    $record: {
      $union: [
        { status: { $enum: ['unpublished'] }, sourceUrl: 'string' },
        { status: { $enum: ['official'] }, dap: 'date|null', dapNote: 'string|null', other: 'date|null', otherNote: 'string|null', interview: 'date|null', fee: 'string|null', notes: { $array: 'string' }, sourceUrl: 'string', otherSourceUrl: 'string' },
      ],
    },
  },
  note: 'string',
};

// ── Règles transversales ────────────────────────────────────────────────────

const DAY = 86_400_000;
const toUtc = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
export const addDays = (iso, n) => new Date(toUtc(iso) + n * DAY).toISOString().slice(0, 10);

/** Étapes qui préparent le dossier Campus France : elles doivent tomber au plus tard le jour de cette étape. */
export const PREPARATORY_STEPS = ['tcf', 'ecole', 'documents'];

/**
 * Règle « aucun rappel après l'échéance » : pour toute arrivée de la fenêtre, l'étape `campus-france`
 * (date = arrivée + offsetDays, rappels 7 jours avant et la veille dans l'app) tombe après l'ouverture
 * de la plateforme et au plus tard à la date limite officielle la plus précoce (tous pays, DAP et hors
 * DAP). Les étapes de préparation la précèdent. Un pays non publié n'a aucune date.
 */
export function checkCampusFranceDates(journey, errors, warnings, today = new Date().toISOString().slice(0, 10)) {
  const cf = journey.steps.find(s => s.id === 'campus-france');
  if (!cf) return void errors.push('journey : étape campus-france absente');
  if (!cf.official) return void errors.push('journey.campus-france.official : absent (dates officielles)');
  const o = cf.official;
  const shapeErrors = [];
  check(o, SHAPES.campusFranceOfficial, 'journey.campus-france.official', shapeErrors);
  if (shapeErrors.length) return void errors.push(...shapeErrors);

  for (const code of COUNTRY_CODES) {
    if (!o.countries[code]) errors.push(`official.countries.${code} : absent (attendu « official » ou « unpublished »)`);
  }
  const deadlines = [];
  for (const [code, c] of Object.entries(o.countries)) {
    if (c.status !== 'official') continue;
    if (!c.dap && !c.other) errors.push(`official.countries.${code} : publié sans aucune date limite`);
    for (const [kind, d] of [['dap', c.dap], ['other', c.other]]) if (d) deadlines.push({ code, kind, date: d });
    if (c.interview && c.dap && c.interview < c.dap) errors.push(`official.countries.${code} : entretien (${c.interview}) avant la date limite (${c.dap})`);
  }
  if (deadlines.length === 0) return void errors.push('official : aucune date limite officielle');
  const earliest = deadlines.reduce((a, b) => (b.date < a.date ? b : a));

  const { from, to } = o.arrivalWindow;
  if (addDays(from, cf.offsetDays) < o.opening) {
    errors.push(`campus-france : arrivée le ${from} → étape le ${addDays(from, cf.offsetDays)}, avant l'ouverture de la plateforme (${o.opening})`);
  }
  for (let a = from; a <= to; a = addDays(a, 1)) {
    const due = addDays(a, cf.offsetDays);
    if (due > earliest.date) {
      errors.push(`campus-france : arrivée le ${a} → étape le ${due}, après la date limite ${earliest.kind} ${earliest.code} (${earliest.date})`);
      break;
    }
  }
  for (const id of PREPARATORY_STEPS) {
    const s = journey.steps.find(x => x.id === id);
    if (!s) errors.push(`journey : étape de préparation ${id} absente`);
    else if (s.offsetDays > cf.offsetDays) errors.push(`journey.${id} : offsetDays ${s.offsetDays} après l'étape campus-france (${cf.offsetDays})`);
  }
  if (today > o.national.studentChoice) warnings.push(`official : la campagne ${o.campaign} est terminée (choix définitif ${o.national.studentChoice}) — publier la campagne suivante`);
  const ageDays = Math.round((toUtc(today) - toUtc(o.verifiedAt)) / DAY);
  if (ageDays > 45) warnings.push(`official : dates relevées il y a ${ageDays} jours (${o.verifiedAt}) — revérifier les pages Campus France`);
}

/** Références internes : chiffres, guides, étapes, lexique. */
export function checkReferences({ journey, figures, manifest, glossary }, errors) {
  const slugs = new Set(manifest.guides.map(g => g.slug));
  const stepIds = new Set(journey.steps.map(s => s.id));
  for (const s of journey.steps) {
    for (const [key, list] of Object.entries(s.guides)) {
      if (key !== 'default' && !COUNTRY_CODES.includes(key)) errors.push(`journey.${s.id}.guides.${key} : pays inconnu`);
      for (const slug of list ?? []) if (!slugs.has(slug)) errors.push(`journey.${s.id}.guides.${key} : guide « ${slug} » absent du manifest`);
    }
    for (const f of s.figures ?? []) {
      const pool = f.kind === 'figure' ? figures.verified : figures.pending;
      if (!pool[f.id]) errors.push(`journey.${s.id}.figures : « ${f.id} » (${f.kind}) introuvable dans figures.json → l'app masquerait le chiffre`);
    }
  }
  if (!slugs.has(journey.safety.guide)) errors.push(`journey.safety.guide : « ${journey.safety.guide} » absent du manifest`);
  for (const id of journey.safety.stepIds) if (!stepIds.has(id)) errors.push(`journey.safety.stepIds : étape « ${id} » inconnue`);
  for (const t of glossary) if (t.stepId && !stepIds.has(t.stepId)) errors.push(`glossary « ${t.term} » : étape « ${t.stepId} » inconnue`);
  const ids = journey.steps.map(s => s.id);
  if (new Set(ids).size !== ids.length) errors.push('journey : identifiants d’étapes en double');
}

/** Clés dont l'app dépend : on peut en ajouter, jamais en retirer (scripts/contract/content-v1.baseline.json). */
export function snapshotKeys({ journey, figures, manifest, cities, countries, glossary, tools }) {
  return {
    stepIds: journey.steps.map(s => s.id).sort(),
    figureKeys: [...Object.keys(figures.verified), ...Object.keys(figures.pending)].sort(),
    journeyGuideSlugs: [...new Set(journey.steps.flatMap(s => Object.values(s.guides).flat()))].sort(),
    guideSlugs: manifest.guides.map(g => g.slug).sort(),
    citySlugs: cities.map(c => c.slug).sort(),
    countryCodes: countries.map(c => c.code).sort(),
    glossaryTerms: glossary.map(t => t.term).sort(),
    budgetCities: tools.budget.cities.map(c => c.slug).sort(),
  };
}

export function checkBaseline(current, baseline, errors) {
  for (const [key, list] of Object.entries(baseline)) {
    const now = new Set(current[key] ?? []);
    const gone = list.filter(v => !now.has(v));
    if (gone.length) errors.push(`${key} : ${gone.length} clé(s) retirée(s) alors que l'app peut en dépendre : ${gone.slice(0, 8).join(', ')}`);
  }
}
