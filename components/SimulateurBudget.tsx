'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { REGULATORY_FIGURES, getTierAt, formatTierValue, describeAdjacentTier } from '@/lib/data/regulatory-figures';

// ── Budget data ───────────────────────────────────────────────────────────
import {
  CITIES,
  type CityData,
  tuitionFigures,
  cvecTier,
  CAF_ESTIMATE,
  CAF_ELIGIBLE_BOURSE,
  CVEC_ANNUAL,
  TUITION_ANNUAL,
  TUITION_MONTHLY_12,
  FIXED_MONTHLY,
  mid,
} from '@/lib/tools/budget';
import { trackToolStart, trackToolComplete } from '@/lib/analytics';
import Photo from '@/components/Photo';
import Flag from '@/components/Flag';
import PhotoFade from '@/components/PhotoFade';
import SourceStub from './SourceStub';
import { COST_SOURCE } from '@/lib/data/cost-of-living';
import { useCount } from '@/lib/use-count';
import { cityPlace, saveTrip, useTrip } from '@/lib/trip';
import { cityPhoto } from '@/lib/official-rent';
import ToolPdfForm, { PDF_FORM_CSS, useToolPdfForm } from '@/components/ToolPdfForm';

const compteBloqueNow      = getTierAt(REGULATORY_FIGURES.compteBloqueMensuel);
const compteBloqueAdjacent = describeAdjacentTier(REGULATORY_FIGURES.compteBloqueMensuel);


const BOURSE_NOTE: Record<string, string> = {
  bcs:         'Boursier sur critères sociaux : tu gardes le droit à l\'APL même hors UE — c\'est l\'une des seules bourses qui l\'ouvre depuis juillet 2026.',
  alternance:  'Ton contrat d\'apprentissage ou de professionnalisation te donne le statut de salarié : tu gardes le droit à l\'APL quelle que soit ta nationalité.',
  salarie:     'Ton activité professionnelle peut t\'ouvrir le droit à l\'APL — la CAF évalue ta situation au cas par cas (nature et régularité du contrat).',
  autre_bourse:'Ta bourse (Eiffel, BGF ou bourse de ton pays) couvre tes frais de scolarité, mais elle n\'ouvre plus, seule, le droit à l\'APL depuis le 1er juillet 2026.',
  aucune:      'Sans bourse sur critères sociaux, apprentissage ni activité pro, tu n\'as plus droit à l\'APL depuis le 1er juillet 2026 — vérifie les alternatives (FNAU, aides municipales, job étudiant).',
};

// 6 questions — step 3 is the new paiement_frais step
const STEPS = ['Ville', 'Logement', 'Niveau', 'Paiement', 'Origine', 'Bourse'];

type Answers = {
  ville: string; logement: string; niveau: string;
  paiement_frais: string; pays: string; bourse: string;
};

const card = (selected: boolean) => `choice${selected ? ' choice--on' : ''}`;


// ── Main component ────────────────────────────────────────────────────────
export default function SimulateurBudget() {
  // steps: 0-5 = questions (6 total), 6 = résultats (accès libre ; PDF par email facultatif, CRO-004)
  const simulateurRef = useRef<HTMLDivElement>(null);
  const [step,     setStep]     = useState(0);
  const [visible,  setVisible]  = useState(true);
  const [answers,  setAnswers]  = useState<Answers>({
    ville: '', logement: '', niveau: '', paiement_frais: '', pays: '', bourse: '',
  });

  const STEP_KEYS: (keyof Answers)[] = ['ville', 'logement', 'niveau', 'paiement_frais', 'pays', 'bourse'];
  const currentKey = STEP_KEYS[step] as keyof Answers | undefined;
  // Ville et pays déjà sur le billet : on ne les redemande pas.
  const trip = useTrip();
  const [known, setKnown] = useState<number[]>([]);
  const touched = useRef(false);
  const asked = [0, 1, 2, 3, 4, 5].filter((i) => !known.includes(i));
  const place = asked.indexOf(step);
  useEffect(() => {
    if (touched.current) return;
    const ville = CITIES.find((item) => item.slug === trip.city?.slug)?.slug;
    const pays = trip.country && (ORIGINS.some((item) => item.val === trip.country) ? trip.country : 'autre');
    if (!ville && !pays) return;
    touched.current = true;
    setAnswers((now) => ({ ...now, ville: ville ?? '', pays: pays ?? '' }));
    setKnown([...(ville ? [0] : []), ...(pays ? [4] : [])]);
    if (ville) setStep(1);
  }, [trip]);
  const canNext = step < 6 && currentKey !== undefined && answers[currentKey] !== '';

  // ── Budget calculation ────────────────────────────────────────────────
  const city          = CITIES.find(c => c.slug === answers.ville);
  const logement      = answers.logement as 'crous' | 'coloc' | 'studio' | 'habitant';
  const niveau        = answers.niveau   as 'licence' | 'master' | 'doctorat';
  const paiementFrais = answers.paiement_frais; // 'unique' | 'mensuel'

  const housing       = city && logement ? mid(city[logement]) : 0;
  const transport     = city ? city.transport : 0;
  const food          = city ? city.food : 0;

  const tuitionAnnual = TUITION_ANNUAL[niveau] ?? 0;
  // CVEC = 105€/an paiement unique à la rentrée — pas mensuel
  const tuitionMonthly = paiementFrais === 'mensuel'
    ? (TUITION_MONTHLY_12[niveau] ?? 0)
    : 0;

  const baseTotal = housing + transport + food + FIXED_MONTHLY.phone + FIXED_MONTHLY.misc;
  const total     = baseTotal + tuitionMonthly;

  const cafEligible = CAF_ELIGIBLE_BOURSE.has(answers.bourse);
  const cafMin = cafEligible && logement ? CAF_ESTIMATE[logement]?.min ?? 0 : 0;
  const cafMax = cafEligible && logement ? CAF_ESTIMATE[logement]?.max ?? 0 : 0;
  const cafMid = Math.round((cafMin + cafMax) / 2);
  const reste  = Math.max(0, total - cafMid);

  const bourseNote = BOURSE_NOTE[answers.bourse] ?? '';

  // ── Navigation ────────────────────────────────────────────────────────
  const transition = (fn: () => void) => {
    setVisible(false);
    setTimeout(() => { fn(); setVisible(true); }, 180);
  };

  const scrollToTop = () => {
    setTimeout(() => {
      simulateurRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };
  const goNext  = () => {
    const next = asked[place + 1];
    if (next !== undefined) { transition(() => setStep(next)); scrollToTop(); }
    else { saveTrip({ budget: total }); trackToolComplete('budget', JSON.stringify(answers)); pdf.reset(); transition(() => setStep(6)); scrollToTop(); }
  };
  const goBack  = () => { if (place > 0) transition(() => setStep(asked[place - 1])); };
  const askAll  = () => transition(() => { setKnown([]); setStep(0); });
  const goReset = () => transition(() => {
    setStep(0);
    setKnown([]);
    setAnswers({ ville: '', logement: '', niveau: '', paiement_frais: '', pays: '', bourse: '' });
    pdf.reset();
  });
  const advancing = useRef(false);
  const select = (key: keyof Answers, val: string) => {
    trackToolStart('budget');
    touched.current = true;
    if (key === 'ville') { const chosen = CITIES.find((item) => item.slug === val); if (chosen) saveTrip({ city: cityPlace(chosen.name) }); }
    if (key === 'pays' && !(val === 'autre' && trip.country)) saveTrip({ country: val });
    setAnswers(a => ({ ...a, [key]: val }));
    // Un choix = la question suivante. La dernière attend « Voir mon budget ».
    if (step < 5 && !advancing.current) {
      advancing.current = true;
      setTimeout(() => { goNext(); setTimeout(() => { advancing.current = false; }, 220); }, 260);
    }
  };

  // ── PDF par email (facultatif) ────────────────────────────────────────
  const pdf = useToolPdfForm({
    tool: 'budget',
    endpoint: '/api/simulateur',
    payload: () => ({
      ville: answers.ville, logement: answers.logement, niveau: answers.niveau,
      paiement_frais: answers.paiement_frais, pays: answers.pays, bourse: answers.bourse,
      housing, food, transport, tuitionMonthly, tuitionAnnual, total, cafMid, reste,
    }),
  });


  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div ref={simulateurRef} className="sim">
      <div className="sim-main">
      {/* Styles mobiles des étapes (auparavant injectés seulement à l'étape email) et du formulaire PDF */}
      <style>{`
        @media (max-width: 640px) {
          .sim-next-wrap { justify-content: stretch !important; }
          .sim-next-btn  { width: 100% !important; justify-content: center !important; }
        }
        ${PDF_FORM_CSS}
      `}</style>

      {/* ── Questions (steps 0-5) ── */}
      {step < 6 && (
        <>
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--accent)' }}>
                {STEPS[step]}, question {place + 1} sur {asked.length}
              </span>
              {place > 0 && (
                <button onClick={goBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', fontWeight: 600, color: 'var(--ink-soft)' }}>
                  ← Retour
                </button>
              )}
            </div>
            <div style={{ height: 3, background: 'var(--panel)', borderRadius: 2 }}>
              <div style={{ height: '100%', borderRadius: 2, background: 'linear-gradient(90deg,#014DF8,var(--accent))', width: `${((place + 1) / asked.length) * 100}%`, transition: 'width 0.4s ease' }} />
            </div>
            {known.length > 0 && (
              <p className="sim-known">Déjà sur ton billet&nbsp;: {[known.includes(0) && city?.name, known.includes(4) && ORIGINS.find((item) => item.val === answers.pays)?.label].filter(Boolean).join(', ')}. <button type="button" onClick={askAll}>Changer</button></p>
            )}
          </div>

          <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(8px)', transition: 'opacity 0.18s ease, transform 0.18s ease' }}>
            <StepContent step={step} answers={answers} select={select} />
          </div>

          {/* Un choix fait avancer tout seul : le bouton ne sert qu'à la dernière question ou après un retour. */}
          {canNext && <div className="sim-next-wrap" style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={goNext}
              disabled={!canNext}
              className="sim-next-btn"
              style={{
                padding: '14px 32px', borderRadius: 12,
                background: canNext ? '#014DF8' : 'var(--panel)',
                border: 'none', cursor: canNext ? 'pointer' : 'not-allowed',
                fontFamily: 'var(--font-dm-sans)', fontWeight: 700,
                fontSize: '0.9375rem',
                color: canNext ? '#fff' : 'var(--ink-soft)',
                transition: 'all 0.2s ease',
                boxShadow: canNext ? '0 4px 24px var(--line)' : 'none',
              }}
            >
              {step === 5 ? 'Voir mon budget' : 'Suivant'}
            </button>
          </div>}
        </>
      )}

      {/* ── Results (step 6) ── */}
      {step === 6 && (
        <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(8px)', transition: 'opacity 0.18s ease, transform 0.18s ease' }}>
          <ResultsPanel
            city={city} housing={housing} food={food} transport={transport}
            tuitionMonthly={tuitionMonthly} tuitionAnnual={tuitionAnnual}
            total={total} cafMin={cafMin} cafMax={cafMax} reste={reste}
            cafEligible={cafEligible}
            logement={logement} niveau={niveau} paiementFrais={paiementFrais}
            bourseNote={bourseNote} answers={answers} onReset={goReset}
            pdfSlot={
              <ToolPdfForm
                {...pdf.slot('full', 'results')}
                idPrefix="sim"
                title="Reçois ton budget en PDF"
                description={`Ton estimation${city ? ` pour ${city.name}` : ''} poste par poste${total > 0 ? ` (${total} €/mois)` : ''}, avec les aides à demander.`}
              />
            }
          />
        </div>
      )}
      </div>
      <Ticket
        city={city} logement={answers.logement} housing={housing} food={food} transport={transport}
        tuitionMonthly={tuitionMonthly} total={total} done={step === 6}
      />
    </div>
  );
}

const LOGEMENT_LABEL: Record<string, string> = { crous: 'Résidence Crous', coloc: 'Colocation', studio: 'Studio', habitant: 'Chez l’habitant' };
const TICKET_PHOTOS = Object.fromEntries([['depart', 'villes/paris'], ...CITIES.map((item) => [item.slug, cityPhoto(item.name)])]);

/** Le ticket de ton mois : chaque réponse y ajoute une ligne, le total suit. */
function Ticket({ city, logement, housing, food, transport, tuitionMonthly, total, done }: {
  city?: CityData; logement: string; housing: number; food: number; transport: number; tuitionMonthly: number; total: number; done: boolean;
}) {
  const shown = useCount(city ? total : 0);
  const lines: [string, number | null][] = [
    [LOGEMENT_LABEL[logement] ?? 'Loyer', logement ? housing : null],
    ['Courses', city ? food : null],
    ['Transport', city ? transport : null],
    ['Téléphone et wifi', city ? FIXED_MONTHLY.phone : null],
    ['Entretien et hygiène', city ? FIXED_MONTHLY.misc : null],
    ...(tuitionMonthly ? [['Frais d’inscription, sur 12 mois', tuitionMonthly] as [string, number]] : []),
  ];
  return (
    <aside className="ticket" data-on={Boolean(city)} data-done={done} aria-label="Ton mois">
      <div className="ticket-photo">
        <PhotoFade photos={TICKET_PHOTOS} active={city?.slug ?? 'depart'} sizes="(max-width: 1023px) 100vw, 460px" />
        <p><small>Ton mois à</small>{city?.name ?? 'Choisis ta ville'}</p>
      </div>
      <dl>
        {lines.map(([label, value]) => (
          <div key={label} data-on={value !== null}><dt>{label}</dt><dd>{value === null ? 'à choisir' : `${value.toLocaleString('fr-FR')}\u00a0€`}</dd></div>
        ))}
      </dl>
      <p className="ticket-total" aria-live="polite"><span>{city?.name && <b>{city.name}</b>}{logement ? 'par mois, avant les aides' : 'par mois, sans le loyer'}</span><strong>{shown.toLocaleString('fr-FR')}&nbsp;€</strong></p>
    </aside>
  );
}

const ORIGINS = [
  { val: 'maroc', label: 'Maroc' }, { val: 'algerie', label: 'Algérie' }, { val: 'tunisie', label: 'Tunisie' },
  { val: 'senegal', label: 'Sénégal' }, { val: 'cote-ivoire', label: 'Côte d’Ivoire' }, { val: 'cameroun', label: 'Cameroun' },
  { val: 'autre', label: 'Autre pays' },
];

function StepContent({ step, answers, select }: {
  step: number; answers: Answers; select: (key: keyof Answers, val: string) => void;
}) {
  const h2Style: React.CSSProperties = { fontFamily: 'var(--font-dm-sans)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15, fontSize: 'clamp(1.19rem,2.64vw,1.72rem)', color: 'var(--ink)', margin: '0 0 8px' };
  const subStyle: React.CSSProperties = { fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: '0 0 28px' };

  // Step 0 — Ville
  if (step === 0) return (
    <div>
      <h2 style={h2Style}>Dans quelle ville tu veux étudier ?</h2>
      <p style={subStyle}>Les prix sont ceux d’un loyer mensuel, de la chambre Crous au studio.</p>
      <div className="sim-cities">
        {CITIES.map(c => (
          <button key={c.slug} onClick={() => select('ville', c.slug)} className={card(answers.ville === c.slug)} aria-pressed={answers.ville === c.slug}>
            <Photo name={cityPhoto(c.name)} sizes="107px" />
            <span><b>{c.name}</b><small>{c.crous[0]} à {c.studio[1].toLocaleString('fr-FR')}&nbsp;€</small></span>
          </button>
        ))}
      </div>
    </div>
  );

  // Step 1 — Logement
  if (step === 1) return (
    <div>
      <h2 style={h2Style}>Quel type de logement tu vises ?</h2>
      <p style={subStyle}>Le CROUS est le plus abordable, mais les places sont limitées.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          { val: 'crous',    label: 'Résidence CROUS',  note: 'Le moins cher — places limitées, à demander très tôt' },
          { val: 'coloc',    label: 'Colocation',        note: 'Bon compromis budget/indépendance — très répandu chez les étudiants' },
          { val: 'studio',   label: 'Studio privé',      note: 'Plus cher mais plus de liberté — idéal si tu travailles' },
          { val: 'habitant', label: "Chez l'habitant",   note: "Rare en France — coût variable, peu d'offres sur le marché" },
        ].map(o => (
          <button key={o.val} onClick={() => select('logement', o.val)} className={card(answers.logement === o.val)} aria-pressed={answers.logement === o.val}>
            <div>
              <div style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: answers.logement === o.val ? 'var(--ink)' : 'var(--ink)' }}>{o.label}</div>
              <div style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', marginTop: 3 }}>{o.note.replace(/ — /g, ', ')}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Step 2 — Niveau d’études
  if (step === 2) return (
    <div>
      <h2 style={h2Style}>Quel est ton niveau d&apos;études ?</h2>
      <p style={subStyle}>Les frais d’inscription varient de {formatTierValue(tuitionFigures.doctorat)} à {formatTierValue(tuitionFigures.master)} selon le niveau.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          { val: 'licence',  label: 'Licence (L1, L2, L3)', note: `${formatTierValue(tuitionFigures.licence)} + CVEC ${formatTierValue(cvecTier)} · source : ${tuitionFigures.licence.sourceLabel}` },
          { val: 'master',   label: 'Master (M1, M2)',       note: `${formatTierValue(tuitionFigures.master)} + CVEC ${formatTierValue(cvecTier)} · source : ${tuitionFigures.master.sourceLabel}` },
          { val: 'doctorat', label: 'Doctorat',              note: `${formatTierValue(tuitionFigures.doctorat)} + CVEC ${formatTierValue(cvecTier)} · frais proches du tarif national` },
        ].map(o => (
          <button key={o.val} onClick={() => select('niveau', o.val)} className={card(answers.niveau === o.val)} aria-pressed={answers.niveau === o.val}>
            <div>
              <div style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: answers.niveau === o.val ? 'var(--ink)' : 'var(--ink)' }}>{o.label}</div>
              <div style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', marginTop: 3 }}>{o.note.replace(/ — /g, ', ')}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Step 3 — Paiement frais (NEW)
  if (step === 3) return (
    <div>
      <h2 style={h2Style}>Comment préfères-tu voir les frais d&apos;inscription ?</h2>
      <p style={subStyle}>
        En réalité, ces frais se paient en une seule fois à la rentrée.
        Choisis comment tu veux les visualiser dans ton budget.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          {
            val: 'unique',
            label: 'En paiement unique (une fois par an)',
            note: 'Les frais sont affichés séparément — vision la plus réaliste de ta trésorerie mensuelle',
            badge: 'Recommandé',
          },
          {
            val: 'mensuel',
            label: 'Répartis sur 12 mois (pour planifier)',
            note: 'Pratique pour calculer combien épargner chaque mois avant la rentrée',
            badge: null,
          },
        ].map(o => (
          <button key={o.val} onClick={() => select('paiement_frais', o.val)} className={card(answers.paiement_frais === o.val)} aria-pressed={answers.paiement_frais === o.val}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: answers.paiement_frais === o.val ? 'var(--ink)' : 'var(--ink)' }}>
                  {o.label}
                </span>
                {o.badge && (
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--good)' }}>
                    {o.badge}
                  </span>
                )}
              </div>
              <div style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', marginTop: 3 }}>{o.note.replace(/ — /g, ', ')}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Step 4 — Pays
  if (step === 4) return (
    <div>
      <h2 style={h2Style}>Tu viens de quel pays ?</h2>
      <p style={subStyle}>On personnalise les ressources selon ta procédure (Campus France, visa…).</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10 }}>
        {ORIGINS.map(o => (
          <button key={o.val} onClick={() => select('pays', o.val)} className={card(answers.pays === o.val)} aria-pressed={answers.pays === o.val}>
            <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', gap: 12 }}><Flag country={o.val} />{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  // Step 5 — Bourse / situation (détermine aussi l'éligibilité à l’APL/CAF depuis juillet 2026)
  if (step === 5) return (
    <div>
      <h2 style={h2Style}>Ta situation : bourse, apprentissage ou emploi ?</h2>
      <p style={subStyle}>Depuis le 1er juillet 2026, ta réponse détermine aussi si tu gardes le droit à l&apos;APL/ALS.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          { val: 'bcs',          label: 'Boursier sur critères sociaux (CROUS)',        note: 'Bourse française basée sur tes ressources — ouvre droit à l\'APL même hors UE' },
          { val: 'alternance',   label: 'En apprentissage ou professionnalisation',      note: 'Statut de salarié — garde le droit à l\'APL quelle que soit ta nationalité' },
          { val: 'salarie',      label: 'J\'ai un emploi salarié en parallèle',          note: 'Peut ouvrir droit à l\'APL — évalué au cas par cas par la CAF' },
          { val: 'autre_bourse', label: 'Bourse Eiffel, BGF ou bourse de mon pays',      note: 'Finance tes études, mais n\'ouvre plus seule le droit à l\'APL depuis juillet 2026' },
          { val: 'aucune',       label: 'Aucune bourse, pas d\'emploi actuellement',     note: 'Tu finances tes études toi-même ou via ta famille — pas d\'APL par défaut' },
        ].map(o => (
          <button key={o.val} onClick={() => select('bourse', o.val)} className={card(answers.bourse === o.val)} aria-pressed={answers.bourse === o.val}>
            <div>
              <div style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: answers.bourse === o.val ? 'var(--ink)' : 'var(--ink)' }}>{o.label}</div>
              <div style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', marginTop: 3 }}>{o.note.replace(/ — /g, ', ')}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  return null;
}

// ── Results panel ─────────────────────────────────────────────────────────
function ResultsPanel({
  city, housing, food, transport,
  tuitionMonthly, tuitionAnnual,
  total, cafMin, cafMax, reste, cafEligible,
  logement, niveau, paiementFrais, bourseNote, answers, onReset, pdfSlot,
}: {
  city: CityData | undefined;
  housing: number; food: number; transport: number;
  tuitionMonthly: number; tuitionAnnual: number;
  total: number; cafMin: number; cafMax: number; reste: number; cafEligible: boolean;
  logement: string; niveau: string; paiementFrais: string; bourseNote: string;
  answers: Answers; onReset: () => void; pdfSlot: React.ReactNode;
}) {
  const PAYS_GUIDE: Record<string, { label: string; slug: string }> = {
    maroc:         { label: 'Étudier depuis le Maroc',          slug: 'etudier-en-france-depuis-le-maroc' },
    algerie:       { label: "Étudier depuis l'Algérie",         slug: 'etudier-en-france-depuis-algerie' },
    tunisie:       { label: 'Étudier depuis la Tunisie',        slug: 'etudier-en-france-depuis-tunisie' },
    senegal:       { label: 'Étudier depuis le Sénégal',        slug: 'etudier-en-france-depuis-senegal' },
    'cote-ivoire': { label: "Étudier depuis la Côte d'Ivoire",  slug: 'etudier-en-france-depuis-cote-ivoire' },
    cameroun:      { label: 'Étudier depuis le Cameroun',       slug: 'etudier-en-france-depuis-cameroun' },
  };
  const paysGuide = PAYS_GUIDE[answers.pays];

  const NIVEAU_LABELS: Record<string, string> = {
    licence: 'Licence hors UE', master: 'Master hors UE', doctorat: 'Doctorat',
  };
  const niveauLabel = NIVEAU_LABELS[niveau] ?? niveau;
  const logementLabel = logement === 'crous' ? 'CROUS' : logement === 'coloc' ? 'colocation' : logement === 'studio' ? 'studio privé' : "chez l'habitant";
  const isMensuel = paiementFrais === 'mensuel';
  const shownBudget = useCount(total);

  const row = (label: string, value: string, sub?: string) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMensuel && sub ? 'flex-start' : 'center', padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
      <div>
        <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)' }}>{label}</span>
        {sub && <div style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', marginTop: 2 }}>{sub}</div>}
      </div>
      <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)', flexShrink: 0, marginLeft: 12 }}>{value}</span>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h2 className="sim-big">
          <span>Il te faut, chaque mois à {city?.name ?? ''}, avant toute aide</span>
          <strong>{shownBudget.toLocaleString('fr-FR')}&nbsp;€</strong>
        </h2>
        <p className="page-text">{isMensuel ? 'Frais d’inscription compris. ' : ''}Un ordre de grandeur, à ajuster à ta situation.</p>

      </div>

      {/* ── Budget mensuel ── */}
      <div style={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 20, padding: 'clamp(20px,3vw,32px)', marginBottom: 20 }}>
        <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: '0 0 4px' }}>
          {isMensuel ? 'Budget mensuel (tout compris)' : 'Dépenses mensuelles'}
        </p>
        {row(`Loyer (${logementLabel})`, `${housing} €`)}
        {row('Courses', `${food} €`)}
        {row('Transport', `${transport} €`)}
        {row('Téléphone et wifi', `${FIXED_MONTHLY.phone} €`)}
        {row('Entretien et hygiène', '100 €')}
        {isMensuel && row(
          'Frais d\'inscription (÷12)',
          `${tuitionMonthly} €`,
          'pour planifier — se paient en 1 seule fois à la rentrée'
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0 0' }}>
          <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>
            Total avant toute aide
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15, fontSize: '1.32rem', color: 'var(--accent)' }}>
              {total.toLocaleString('fr-FR')} €
            </span>
          </div>
        </div>

        <SourceStub url={COST_SOURCE.url} site="Loyer Crous, courses et hygiène : Campus France" date={`Mise à jour ${COST_SOURCE.updated}. ${logement === 'coloc' || logement === 'habitant' ? 'Loyer : estimation Dalili, sans source officielle.' : logement === 'studio' ? 'Loyer : Carte des loyers 2025, ANIL.' : 'Milieu de la fourchette pour le loyer.'} Téléphone et wifi : estimation.`} />
      </div>

      {/* ── Ce qui peut alléger le mois : jamais déduit, rien n'est garanti ── */}
      <div style={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 20, padding: 'clamp(20px,3vw,28px)', marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, fontSize: '1.2rem', letterSpacing: '-0.02em', margin: '0 0 6px' }}>Ce qui peut alléger ton mois</h3>
        <p style={{ margin: '0 0 6px', color: 'var(--ink-soft)' }}>Rien n’est déduit du total&nbsp;: ces aides dépendent de ta situation.</p>
        <ul className="sim-help">
          <li><strong>Repas à 1&nbsp;€ au restaurant universitaire.</strong> Ouvert à tous les étudiants depuis le 4&nbsp;mai 2026. Le tarif était de 3,30&nbsp;€.</li>
          <li><strong>Complémentaire santé solidaire.</strong> Elle peut remplacer une mutuelle payante, si tes ressources sont sous le plafond.</li>
          <li><strong>Abonnement de transport étudiant.</strong> Compare le forfait annuel au mensuel sur le site du réseau de {city?.name ?? 'ta ville'}.</li>
        </ul>
      </div>

      {/* ── CAF ── */}
      <div style={{ background: cafEligible ? 'rgba(34,197,94,0.06)' : 'rgba(245,158,11,0.06)', border: cafEligible ? '1px solid rgba(34,197,94,0.2)' : '1px solid rgba(245,158,11,0.2)', borderRadius: 20, padding: 'clamp(20px,3vw,28px)', marginBottom: 20 }}>
        <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: cafEligible ? 'var(--good)' : 'var(--warn)', margin: '0 0 4px' }}>
          Aides estimées
        </p>
        {!cafEligible ? (
          <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: '8px 0 0', lineHeight: 1.7 }}>
            D&apos;après ta situation déclarée, tu n&apos;as <strong style={{ color: 'var(--warn)' }}>plus droit à l&apos;APL/ALS depuis le 1er juillet 2026</strong> — cette aide est désormais réservée aux boursiers sur critères sociaux, apprentis, en professionnalisation ou salariés pour les étudiants hors UE/EEE/Suisse. Ton budget ci-dessus ne compte donc aucune aide au logement. Détail des exceptions et alternatives (FNAU, aides municipales) : {' '}
            <Link href="/blog/reforme-apl-etudiant-etranger-2026" style={{ color: 'var(--warn)', textDecoration: 'underline' }}>réforme APL 2026</Link>.
          </p>
        ) : logement !== 'habitant' ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)' }}>APL / CAF (estimation)</span>
              <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--good)' }}>
                {cafMin > 0 ? `−${cafMin} à −${cafMax} €` : '−0 à −80 €'}
              </span>
            </div>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: '0 0 12px', lineHeight: 1.6 }}>
              Estimation indicative — montant réel calculé sur{' '}
              <a href="https://www.caf.fr/allocataires/aides-et-demarches/droits-et-prestations/simulateur-de-droits" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--good)', textDecoration: 'underline' }}>caf.fr</a>.
            </p>
            <div style={{ height: 1, background: 'rgba(34,197,94,0.15)', marginBottom: 16 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>Reste à financer</span>
              <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15, fontSize: '1.32rem', color: 'var(--ink)' }}>~{reste} €</span>
            </div>
          </>
        ) : (
          <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: '8px 0 0' }}>
            Le logement chez l&apos;habitant est rarement éligible à l&apos;APL. Vérifie sur{' '}
            <a href="https://www.caf.fr" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--good)' }}>caf.fr</a>.
          </p>
        )}
      </div>

      {/* ── Frais d'inscription ── */}
      <div style={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 20, padding: 'clamp(20px,3vw,28px)', marginBottom: 20 }}>
        {isMensuel ? (
          <>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)', margin: '0 0 4px' }}>
              Frais d&apos;inscription — Répartis sur 12 mois
            </p>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: '0 0 16px', lineHeight: 1.6 }}>
              Pour faciliter la planification de ton épargne avant la rentrée.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)' }}>{niveauLabel}</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', display: 'block', marginTop: 2 }}>{tuitionAnnual} € ÷ 12</span>
                </div>
                <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>{tuitionMonthly} €/mois</span>
              </div>
            </div>
            <div style={{ marginTop: 12, padding: '11px 14px', background: 'var(--tint)', border: '1px solid var(--line)', borderRadius: 8 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: 0, lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--ink)' }}>CVEC {formatTierValue(cvecTier)}</strong> — paiement unique à la rentrée sur <strong style={{ color: 'var(--ink)' }}>cvec.etudiant.gouv.fr</strong>. Exonération possible si boursier.
              </p>
            </div>
            <div style={{ marginTop: 10, padding: '12px 14px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 8 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: 0, lineHeight: 1.6 }}>
                En réalité ces frais se paient <strong style={{ color: 'var(--ink-soft)' }}>en une seule fois</strong> à la rentrée. Cette vue mensuelle est pour planifier ton épargne.
              </p>
            </div>
          </>
        ) : (
          <>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)', margin: '0 0 4px' }}>
              Frais d&apos;inscription — À prévoir à la rentrée
            </p>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: '0 0 16px', lineHeight: 1.6 }}>
              À payer <strong style={{ color: 'var(--ink-soft)' }}>une seule fois</strong> à l&apos;inscription, en plus de ton budget mensuel.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {[
                { label: niveauLabel, amount: `${tuitionAnnual} €` },
                { label: '+ CVEC',   amount: `${CVEC_ANNUAL} €` },
              ].map((it, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)' }}>{it.label}</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>{it.amount}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0 0' }}>
                <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>Total des frais d&apos;inscription</span>
                <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15, fontSize: '1.12rem', color: 'var(--ink)' }}>{tuitionAnnual + CVEC_ANNUAL} €</span>
              </div>
            </div>
            <div style={{ marginTop: 12, padding: '11px 14px', background: 'var(--tint)', border: '1px solid var(--line)', borderRadius: 8 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: 0, lineHeight: 1.6 }}>
                La <strong style={{ color: 'var(--ink)' }}>CVEC se paie une seule fois</strong> avant ton inscription sur <strong style={{ color: 'var(--ink)' }}>cvec.etudiant.gouv.fr</strong>. Exonération possible si boursier.
              </p>
            </div>
            <div style={{ marginTop: 10, padding: '12px 14px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 8 }}>
              <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: 0, lineHeight: 1.65 }}>
                La plupart des universités <strong style={{ color: 'var(--ink-soft)' }}>exonèrent les étudiants hors UE</strong> des frais différenciés. Vérifie sur le site de ton université.
              </p>
            </div>
          </>
        )}
        <div style={{ marginTop: 14, textAlign: 'right' }}>
          <a href="https://www.campusfrance.org/fr/cout-etudes-superieures-france-frais-inscription" target="_blank" rel="noopener noreferrer"
            style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}>
            Guide des frais de scolarité, Campus France
          </a>
        </div>
      </div>

      {/* ── Note visa consulat ── */}
      <div style={{ background: 'var(--tint)', border: '1px solid var(--line)', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
        <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--accent)', margin: '0 0 6px' }}>
          Visa étudiant — exigence consulaire
        </p>
        <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: 0, lineHeight: 1.7 }}>
          Le consulat français exige de justifier <strong style={{ color: 'var(--ink)' }}>{formatTierValue(compteBloqueNow)} minimum</strong> de ressources pour obtenir ton visa étudiant{compteBloqueAdjacent ? ` (${compteBloqueAdjacent} — ${compteBloqueNow.sourceLabel})` : ''}, soit environ <strong style={{ color: 'var(--ink)' }}>{Math.round(compteBloqueNow.value * 12).toLocaleString('fr-FR')} € disponibles</strong> sur ton compte bancaire pour 12 mois. Ce chiffre est une exigence administrative, pas un budget de vie.
        </p>
      </div>

      {/* ── Bourse note ── */}
      {bourseNote && (
        <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
          <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: 0, lineHeight: 1.7 }}>
            {bourseNote}
          </p>
        </div>
      )}

      {/* ── PDF par email (facultatif) ── */}
      <div style={{ marginBottom: 24 }}>{pdfSlot}</div>

      {/* ── CTAs ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12, marginBottom: 32 }}>
        <Link href="/checklist" data-cta="checklist" data-cta-location="simulateur_result" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '18px 20px', borderRadius: 14, background: '#014DF8', textDecoration: 'none', boxShadow: '0 4px 24px var(--line)' }}>
          <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: '#fff' }}>Ma checklist d’arrivée</span>
          <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'rgba(255,255,255,0.9)' }}>32 démarches, en PDF gratuit</span>
        </Link>
        {city && (
          <Link href={`/villes/${city.slug}`} style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '18px 20px', borderRadius: 14, background: 'var(--panel)', border: '1px solid var(--line)', textDecoration: 'none' }}>
            <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>Guide {city.name}</span>
            <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)' }}>Quartiers, logement, transport, vie étudiante</span>
          </Link>
        )}
        {paysGuide && (
          <Link href={`/pays/${paysGuide.slug}`} style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '18px 20px', borderRadius: 14, background: 'var(--panel)', border: '1px solid var(--line)', textDecoration: 'none' }}>
            <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>{paysGuide.label}</span>
            <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink)' }}>Visa, Campus France, procédure complète</span>
          </Link>
        )}
      </div>

      {/* Recommencer */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <button onClick={onReset} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-dm-sans)', fontWeight: 600, fontSize: '0.9375rem', color: 'var(--ink-soft)' }}>
          Recommencer la simulation
        </button>
      </div>

      <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', margin: 0, lineHeight: 1.7 }}>
        Estimation indicative — juillet 2026. Frais d&apos;inscription (Licence {formatTierValue(tuitionFigures.licence)}, Master {formatTierValue(tuitionFigures.master)}, Doctorat {formatTierValue(tuitionFigures.doctorat)}) + CVEC {formatTierValue(cvecTier)}. Actualisés chaque année — vérifier sur{' '}
        <a href="https://www.campusfrance.org" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ink-soft)', textDecoration: 'underline' }}>campusfrance.org</a>. L&apos;APL/ALS est soumise, depuis le 1er juillet 2026, à une condition d&apos;éligibilité pour les étudiants hors UE/EEE/Suisse (
        <a href="/blog/reforme-apl-etudiant-etranger-2026" style={{ color: 'var(--ink-soft)', textDecoration: 'underline' }}>détail ici</a>
        ) — vérifier le montant réel sur{' '}
        <a href="https://www.caf.fr" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ink-soft)', textDecoration: 'underline' }}>caf.fr</a>.
      </p>
    </div>
  );
}
