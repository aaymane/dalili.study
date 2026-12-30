'use client';

import { useState, useEffect, useTransition } from 'react';
import Link from 'next/link';
import { CITIES } from '@/lib/cities';
import { getScores, recommander, totalScore } from '@/lib/comparer-scores';
import type { CityScores } from '@/lib/comparer-scores';
import { trackToolStart, trackToolComplete } from '@/lib/analytics';
import SourceStub from '@/components/SourceStub';
import { COST_SOURCE, officialMonth, rangeLabel } from '@/lib/data/cost-of-living';
import { RENT_SOURCE, getOfficialRent, monthlyRent } from '@/lib/official-rent';
import ToolPdfForm, { PDF_FORM_CSS, useToolPdfForm } from '@/components/ToolPdfForm';
import ScrollRegion from '@/components/ScrollRegion';

// ── Config ───────────────────────────────────────────────────────────────

const VILLE_COLORS = ['#014DF8', '#0a7043', '#7a2fc4'] as const;

const CITY_LIST = [
  { slug: 'etudier-a-paris',            region: 'Île-de-France' },
  { slug: 'etudier-a-lyon',             region: 'Auvergne-Rhône-Alpes' },
  { slug: 'etudier-a-toulouse',         region: 'Occitanie' },
  { slug: 'etudier-a-marseille',        region: 'PACA' },
  { slug: 'etudier-a-bordeaux',         region: 'Nouvelle-Aquitaine' },
  { slug: 'etudier-a-montpellier',      region: 'Occitanie' },
  { slug: 'etudier-a-strasbourg',       region: 'Grand Est' },
  { slug: 'etudier-a-lille',            region: 'Hauts-de-France' },
  { slug: 'etudier-a-rennes',           region: 'Bretagne' },
  { slug: 'etudier-a-nantes',           region: 'Pays de la Loire' },
  { slug: 'etudier-a-grenoble',         region: 'Auvergne-Rhône-Alpes' },
  { slug: 'etudier-a-nice',             region: 'PACA' },
  { slug: 'etudier-a-clermont-ferrand', region: 'Auvergne' },
  { slug: 'etudier-a-dijon',            region: 'Bourgogne' },
];

const SCORE_LABELS: Array<{ key: keyof CityScores; label: string; desc: string }> = [
  { key: 'budget',     label: 'Budget',             desc: 'Budget mensuel accessible' },
  { key: 'emploi',     label: 'Emploi / Stage',     desc: 'Opportunités d\'emploi et de stage' },
  { key: 'communaute', label: 'Communauté',          desc: 'Présence maghrébine & africaine' },
  { key: 'meteo',      label: 'Qualité de vie',      desc: 'Climat, cadre de vie, loisirs' },
  { key: 'transport',  label: 'Transport',            desc: 'Réseau de transports en commun' },
];

// ── SVG icons ────────────────────────────────────────────────────────────

function IconCheck({ color = '#0a7043', size = 14 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconWarning({ color = '#8a5200', size = 14 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function IconTrophy({ color = '#8a5200', size = 16 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="8 6 8 2 16 2 16 6" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
      <path d="M8 6H4a2 2 0 0 0-2 2v2a4 4 0 0 0 4 4h2" />
      <path d="M16 6h4a2 2 0 0 1 2 2v2a4 4 0 0 1-4 4h-2" />
      <rect x="6" y="6" width="12" height="8" rx="1" />
    </svg>
  );
}


// ── Stars component ───────────────────────────────────────────────────────

function Stars({ score, color }: { score: number; color: string; size?: number }) {
  return <span className="gauge" aria-hidden="true"><i style={{ transform: `scaleX(${score / 5})`, background: color }} /></span>;
}
/** « Le mieux noté » n'a de sens que si une seule ville est en tête. */
const isAlone = (value: number, values: number[], best: number) => value === best && values.filter((item) => item === best).length === 1;

// ── Main component ────────────────────────────────────────────────────────

/** Nom de ville tel qu'il apparaît dans le lien partagé (?villes=paris,lyon). */
const urlName = (slug: string) => CITIES[slug]?.name.toLowerCase().replace(/\s+/g, '-') ?? slug;

export default function ComparateurVilles() {
  const [selected, setSelected]  = useState<string[]>([]);
  const [showing,  setShowing]   = useState(false);
  const [copied,   setCopied]    = useState(false);
  const [, start] = useTransition();
  // PDF par email facultatif ; liste d'attente sur case cochée uniquement (CRO-004)
  const pdf = useToolPdfForm({ tool: 'comparateur', endpoint: '/api/comparer', payload: () => ({ villes: selected }) });

  // Lien partagé : rouvre la comparaison (« Partager » écrit ?villes=paris,lyon).
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('villes')?.split(',') ?? [];
    const slugs = CITY_LIST.map(c => c.slug).filter(s => wanted.includes(urlName(s))).slice(0, 3);
    if (slugs.length === 0) return;
    setSelected(slugs);
    setShowing(slugs.length >= 2);
  }, []);

  // Sync URL param
  useEffect(() => {
    if (selected.length === 0) return;
    const url = new URL(window.location.href);
    url.searchParams.set('villes', selected.map(urlName).join(','));
    window.history.replaceState({}, '', url.toString());
  }, [selected]);

  function toggleCity(slug: string) {
    trackToolStart('comparateur');
    setSelected(prev => {
      if (prev.includes(slug)) return prev.filter(s => s !== slug);
      if (prev.length >= 3) return prev;
      return [...prev, slug];
    });
    setShowing(false);
    pdf.reset();
  }

  function handleCompare() {
    if (selected.length < 2) return;
    trackToolComplete('comparateur', [...selected].sort().join(','));
    start(() => setShowing(true));
    setTimeout(() => {
      document.getElementById('comparer-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  async function handleShare() {
    const url = window.location.href;
    await navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const selectedCities = selected.map(slug => ({ slug, city: CITIES[slug], scores: getScores(slug) })).filter(x => x.city);
  const recoSlug       = showing ? recommander(selected) : '';
  const recoCity       = CITIES[recoSlug];

  function buildRecoText(): string {
    if (!recoCity) return '';
    const scores  = getScores(recoSlug);
    const reasons: string[] = [];
    if (scores.budget >= 4)     reasons.push('excellent rapport qualité/coût');
    if (scores.emploi >= 4.5)   reasons.push('opportunités de stages et d\'emploi exceptionnelles');
    if (scores.meteo >= 4.5)    reasons.push('qualité de vie et climat remarquables');
    if (scores.communaute >= 4.5) reasons.push('forte présence maghrébine');
    const others = selected.filter(s => s !== recoSlug).map(s => CITIES[s]?.name).filter(Boolean).join(' et ');
    const reasonStr = reasons.slice(0, 2).join(' et ') || 'son équilibre global';
    return `${others ? `Parmi ${others} et ${recoCity.name}` : recoCity.name}, nous recommandons ${recoCity.name} pour son ${reasonStr}. Compte ${rangeLabel(officialMonth(recoCity.name, 'crous').total)} par mois en chambre Crous, ${rangeLabel(officialMonth(recoCity.name, 'seul').total)} seul en appartement, sans aide.`;
  }

  return (
    <>
      <style>{`
        @keyframes fadeIn   { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp  { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        ${PDF_FORM_CSS}
        @media (max-width: 640px) {
          .cv-cols-grid { grid-template-columns: 1fr !important; }
          .cv-reco-btns { flex-direction: column !important; }
          .cv-reco-btns a { text-align: center; justify-content: center; }
        }
      `}</style>

      <h2 className="page-h2" id="cv-villes">Choisis deux ou trois villes</h2>
      <div className="choices choices--cities" role="group" aria-labelledby="cv-villes">
        {CITY_LIST.map(({ slug, region }) => {
          const on = selected.includes(slug);
          return (
            <button key={slug} type="button" aria-pressed={on} disabled={!on && selected.length >= 3} onClick={() => toggleCity(slug)}>
              <b>{CITIES[slug]?.name}</b><small>{region}</small>
            </button>
          );
        })}
      </div>
      <div className="tool-bar">
        <button type="button" className="day-button" onClick={handleCompare} disabled={selected.length < 2}>
          {selected.length >= 2 ? `Comparer ${selectedCities.map(x => x.city?.name).join(', ')}` : selected.length === 1 ? 'Encore une ville' : 'Choisis deux villes'}
        </button>
        {showing && <button type="button" className="day-button day-button--second" onClick={handleShare}>{copied ? 'Lien copié' : 'Partager'}</button>}
      </div>

      {/* ── Results ────────────────────────────────────────────────────── */}
      {showing && selectedCities.length >= 2 && (
        <div id="comparer-result" style={{ animation: 'fadeIn 0.5s ease' }}>

          {/* ── Section 1 — Budget & Logement ──────────────────────────── */}
          <div style={{ marginBottom: 48 }}>
            <SectionHeader label="Budget & Logement" icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            } />

            <ScrollRegion label="Comparaison des budgets">
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: selectedCities.length > 2 ? 520 : 0 }}>
                <thead>
                  <tr>
                    <th style={{ ...thStyle, textAlign: 'left', width: '30%' }}> </th>
                    {selectedCities.map((item, i) => (
                      <th key={item.slug} style={{ ...thStyle, background: `${VILLE_COLORS[i]}18`, borderTop: `2px solid ${VILLE_COLORS[i]}` }}>
                        <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>{item.city?.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ ...tdStyle, fontWeight: 700, color: 'var(--ink)' }}>Loyer officiel, {RENT_SOURCE.surface}&nbsp;m²</td>
                    {selectedCities.map(item => {
                      const rent = getOfficialRent(item.city?.name ?? '');
                      return <td key={item.slug} style={{ ...tdStyle, fontWeight: 700, color: 'var(--ink)' }}>{rent ? `${monthlyRent(rent)} €/mois` : 'Non publié'}</td>;
                    })}
                  </tr>
                  {([
                    { label: 'Chambre CROUS',   getter: (c: typeof CITIES[string]) => c.costCrous        },
                    { label: 'Appartement, seul', getter: (c: typeof CITIES[string]) => c.costStudio       },
                    { label: 'Appartement, à deux', getter: (c: typeof CITIES[string]) => c.costColoc        },
                    { label: 'Transport/mois',  getter: (c: typeof CITIES[string]) => c.costTransport    },
                    { label: 'Un mois complet, chambre Crous', getter: (c: typeof CITIES[string]) => `${rangeLabel(officialMonth(c.name, 'crous').total)}/mois` },
                    { label: 'Un mois complet, seul en appartement', getter: (c: typeof CITIES[string]) => `${rangeLabel(officialMonth(c.name, 'seul').total)}/mois` },
                  ] as const).map((row, ri) => (
                    <tr key={row.label} style={{ background: ri % 2 === 0 ? 'var(--panel)' : 'transparent' }}>
                      <td style={{ ...tdStyle, color: 'var(--ink-soft)', fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', fontWeight: 600 }}>{row.label}</td>
                      {selectedCities.map((item, i) => {
                        const city = item.city;
                        const val  = city ? row.getter(city) : '-';
                        const text = typeof val === 'number' ? `${val} €/mois` : String(val ?? '-');
                        const isBestKey = row.label === 'Un mois complet, seul en appartement';
                        const mins = selectedCities.map(x => x.city?.monthlyBudgetMax ?? Infinity);
                        const isBest = isBestKey && city && isAlone(city.monthlyBudgetMax, mins, Math.min(...mins));
                        return (
                          <td key={item.slug} style={{ ...tdStyle, fontWeight: isBest ? 700 : 400, color: isBest ? VILLE_COLORS[i] : 'var(--ink-soft)', position: 'relative' }}>
                            {text}
                            {isBest && <span style={{ marginLeft: 6, fontSize: '0.9375rem', color: 'var(--good)', fontFamily: 'var(--font-dm-sans)', fontWeight: 700 }}>Le plus bas</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
            <SourceStub url={RENT_SOURCE.url} site="Appartements : Carte des loyers 2025, ANIL" date={`Vide, ${RENT_SOURCE.surface} m², charges comprises`} />
            <SourceStub url={COST_SOURCE.url} site="Autres dépenses : Campus France" date={`Mise à jour ${COST_SOURCE.updated}. Aucune aide n’est déduite.`} />
          </div>

          {/* ── Section 2 — Universités ────────────────────────────────── */}
          <div style={{ marginBottom: 48 }}>
            <SectionHeader label="Universités présentes" icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            } />
            <div className="cv-cols-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${selectedCities.length}, 1fr)`, gap: 12 }}>
              {selectedCities.map((item, i) => (
                <div key={item.slug} style={{
                  padding: 20,
                  background: `${VILLE_COLORS[i]}08`,
                  border: `1px solid ${VILLE_COLORS[i]}22`,
                  borderRadius: 12,
                }}>
                  <p style={{ margin: '0 0 14px', fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: VILLE_COLORS[i] }}>
                    {item.city?.name}
                  </p>
                  {item.city?.universities.map(u => (
                    <div key={u.name} style={{ marginBottom: 8 }}>
                      {u.slug ? (
                        <Link
                          href={`/universites/${u.slug}`}
                          style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', textDecoration: 'none', lineHeight: 1.5 }}
                          onMouseEnter={e => { e.currentTarget.style.color = 'var(--ink)'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-soft)'; }}
                        >
                          {u.name}
                          <span style={{ color: 'var(--ink-soft)', marginLeft: 4, fontSize: '0.9375rem' }}>→</span>
                        </Link>
                      ) : (
                        // No dedicated page for this establishment — plain text, no dead link.
                        <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                          {u.name}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* ── Section 3 — Notre avis, sur 5 ──────────────────────────────── */}
          <div style={{ marginBottom: 48 }}>
            <SectionHeader label="Notre avis, sur 5" icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            } />
            <ScrollRegion label="Comparaison des scores">
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: selectedCities.length > 2 ? 520 : 0 }}>
                <thead>
                  <tr>
                    <th style={{ ...thStyle, textAlign: 'left', width: '30%' }}> </th>
                    {selectedCities.map((item, i) => (
                      <th key={item.slug} style={{ ...thStyle, background: `${VILLE_COLORS[i]}18`, borderTop: `2px solid ${VILLE_COLORS[i]}` }}>
                        <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>{item.city?.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SCORE_LABELS.map(({ key, label, desc }, ri) => (
                    <tr key={key} style={{ background: ri % 2 === 0 ? 'var(--panel)' : 'transparent' }}>
                      <td style={{ ...tdStyle }}>
                        <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 600, fontSize: '0.9375rem', color: 'var(--ink-soft)', display: 'block' }}>{label}</span>
                        <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)' }}>{desc}</span>
                      </td>
                      {selectedCities.map((item, i) => {
                        const score   = item.scores[key];
                        const all     = selectedCities.map(x => x.scores[key]);
                        const isBest  = isAlone(score, all, Math.max(...all));
                        return (
                          <td key={item.slug} style={{ ...tdStyle }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <Stars score={score} color={VILLE_COLORS[i]} size={13} />
                              <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: isBest ? VILLE_COLORS[i] : 'var(--ink-soft)' }}>
                                {score}/5{isBest && selectedCities.length > 1 ? ', le mieux noté' : ''}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {/* Total row */}
                  <tr style={{ background: 'var(--tint)' }}>
                    <td style={{ ...tdStyle, fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink)' }}>Score total</td>
                    {selectedCities.map((item, i) => {
                      const total   = totalScore(item.scores);
                      const totals  = selectedCities.map(x => totalScore(x.scores));
                      const isBest  = isAlone(total, totals, Math.max(...totals));
                      return (
                        <td key={item.slug} style={{ ...tdStyle }}>
                          <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: isBest ? VILLE_COLORS[i] : 'var(--ink-soft)' }}>
                            {total.toFixed(1)}/25
                          </span>
                          {isBest && selectedCities.length > 1 && (
                            <span style={{ marginLeft: 6, fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', fontWeight: 700, color: 'var(--good)' }}>Le mieux noté</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </ScrollRegion>
          </div>

          {/* ── Section 4 — Avantages & Inconvénients ──────────────────── */}
          <div style={{ marginBottom: 48 }}>
            <SectionHeader label="Avantages & Inconvénients" icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
            } />
            <div className="cv-cols-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${selectedCities.length}, 1fr)`, gap: 12 }}>
              {selectedCities.map((item, i) => (
                <div key={item.slug} style={{ padding: 20, background: `${VILLE_COLORS[i]}07`, border: `1px solid ${VILLE_COLORS[i]}20`, borderRadius: 12 }}>
                  <p style={{ margin: '0 0 14px', fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: VILLE_COLORS[i] }}>
                    {item.city?.name}
                  </p>
                  {item.city?.pros.map((pro, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                      <div style={{ paddingTop: 1, flexShrink: 0 }}><IconCheck size={12} /></div>
                      <p style={{ margin: 0, fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', lineHeight: 1.6 }}>{pro}</p>
                    </div>
                  ))}
                  <div style={{ margin: '12px 0 8px', height: 1, background: 'var(--panel)' }} />
                  {item.city?.cons.map((con, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                      <div style={{ paddingTop: 1, flexShrink: 0 }}><IconWarning size={12} /></div>
                      <p style={{ margin: 0, fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', lineHeight: 1.6 }}>{con}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* ── Section 5 — Avis DALILI ────────────────────────────────── */}
          <div style={{ marginBottom: 48 }}>
            <SectionHeader label="Avis DALILI" icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            } />
            <div className="cv-cols-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${selectedCities.length}, 1fr)`, gap: 12 }}>
              {selectedCities.map((item, i) => (
                <div key={item.slug} style={{
                  padding: '20px 20px 20px 22px',
                  background: 'var(--panel)',
                  border: '1px solid var(--line)',
                  borderLeft: `3px solid ${VILLE_COLORS[i]}`,
                  borderRadius: '0 12px 12px 0',
                }}>
                  <p style={{ margin: '0 0 10px', fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: VILLE_COLORS[i] }}>
                    {item.city?.name}
                  </p>
                  <p style={{ margin: 0, fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', lineHeight: 1.75, fontStyle: 'italic' }}>
                    &ldquo;{item.city?.avis}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Section 6 — Notre recommandation ───────────────────────── */}
          {recoCity && (
            <div style={{
              padding: 'clamp(24px,4vw,36px)',
              background: 'rgba(245,158,11,0.05)',
              border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: 16,
              marginBottom: 48,
              animation: 'slideUp 0.5s ease 0.2s both',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <IconTrophy />
                <span style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--warn)' }}>
                  Notre recommandation
                </span>
              </div>
              <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-dm-sans)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15, fontSize: 'clamp(1.06rem,1.98vw,1.45rem)', color: 'var(--ink)' }}>
                {recoCity.name}
              </h2>
              <p style={{ margin: '0 0 20px', fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', color: 'var(--ink-soft)', lineHeight: 1.75 }}>
                {buildRecoText()}
              </p>
              <div className="cv-reco-btns" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link href={`/villes/${recoCity.slug}`} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  padding: '11px 22px',
                  background: '#8a5200', color: '#000',
                  borderRadius: 8,
                  fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem',
                  textDecoration: 'none',
                }}>
                  Guide complet {recoCity.name}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                </Link>
                <Link href="/simulateur" data-cta="simulateur" data-cta-location="comparateur_result" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  padding: '11px 22px',
                  background: 'var(--panel)', color: 'var(--ink-soft)',
                  border: '1px solid var(--line)',
                  borderRadius: 8,
                  fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem',
                  textDecoration: 'none',
                }}>
                  Calculer mon budget →
                </Link>
                <Link href="/calendrier" data-cta="calendrier" data-cta-location="comparateur_result" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  padding: '11px 22px',
                  background: 'var(--panel)', color: 'var(--ink-soft)',
                  border: '1px solid var(--line)',
                  borderRadius: 8,
                  fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem',
                  textDecoration: 'none',
                }}>
                  Calendrier Campus France →
                </Link>
              </div>
            </div>
          )}

          {/* ── PDF par email (facultatif) ── */}
          <ToolPdfForm
            {...pdf.slot('full', 'results')}
            idPrefix="cv"
            title="Reçois cette comparaison en PDF"
            description={`Le tableau comparatif complet pour ${selectedCities.map(x => x.city?.name).join(', ')}, avec notre recommandation et les guides des villes.`}
          />

        </div>
      )}
    </>
  );
}

// ── Shared sub-components ────────────────────────────────────────────────

function SectionHeader({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--tint)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <h2 style={{ margin: 0, fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--ink-soft)' }}>
        {label}
      </h2>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '12px 10px',
  fontFamily: 'var(--font-dm-sans)',
  fontSize: '0.9375rem',
  fontWeight: 600,
  color: 'var(--ink-soft)',
  textAlign: 'center',
  background: 'var(--panel)',
  borderBottom: '1px solid var(--line)',
};

const tdStyle: React.CSSProperties = {
  padding: '12px 10px',
  fontFamily: 'var(--font-dm-sans)',
  fontSize: '0.9375rem',
  color: 'var(--ink-soft)',
  borderBottom: '1px solid var(--line)',
  verticalAlign: 'middle',
};
