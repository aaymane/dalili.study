'use client';

import Link from 'next/link';
import { CITIES } from '@/lib/cities';
import { CITY_SCORES } from '@/lib/comparer-scores';
import { PAYS_INFO, RENTREES } from '@/lib/calendrier-data';

const VILLES_COUNT = Object.keys(CITIES).length;
const VILLES_COMPARATEUR_COUNT = Object.keys(CITY_SCORES).length;
const PAYS_COUNT = Object.keys(PAYS_INFO).length;
const RENTREES_COUNT = Object.keys(RENTREES).length;

// ── Professional SVG icon components ─────────────────────────────────────

function IconCalculator({ size = 28, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <line x1="8" y1="6" x2="16" y2="6" />
      <line x1="8" y1="10" x2="8" y2="10" strokeWidth="2.4" />
      <line x1="12" y1="10" x2="12" y2="10" strokeWidth="2.4" />
      <line x1="16" y1="10" x2="16" y2="10" strokeWidth="2.4" />
      <line x1="8" y1="14" x2="8" y2="14" strokeWidth="2.4" />
      <line x1="12" y1="14" x2="12" y2="14" strokeWidth="2.4" />
      <line x1="16" y1="14" x2="16" y2="14" strokeWidth="2.4" />
      <line x1="8" y1="18" x2="12" y2="18" strokeWidth="2.4" />
      <line x1="16" y1="18" x2="16" y2="18" strokeWidth="2.4" />
    </svg>
  );
}

function IconCalendar({ size = 28, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="8" y1="14" x2="8" y2="14" strokeWidth="2.4" />
      <line x1="12" y1="14" x2="12" y2="14" strokeWidth="2.4" />
      <line x1="16" y1="14" x2="16" y2="14" strokeWidth="2.4" />
      <line x1="8" y1="18" x2="8" y2="18" strokeWidth="2.4" />
      <line x1="12" y1="18" x2="12" y2="18" strokeWidth="2.4" />
    </svg>
  );
}

function IconBarChart({ size = 28, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  );
}

function IconAssistant({ size = 28, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <line x1="8.5" y1="10.5" x2="8.5" y2="10.5" strokeWidth="2.4" />
      <line x1="12" y1="10.5" x2="12" y2="10.5" strokeWidth="2.4" />
      <line x1="15.5" y1="10.5" x2="15.5" y2="10.5" strokeWidth="2.4" />
    </svg>
  );
}

const TOOLS = [
  {
    id:     'simulateur',
    href:   '/simulateur',
    accent: '#014DF8',
    Icon:   IconCalculator,
    tag:    '01',
    title:  'Simulateur budget',
    desc:   'Calcule ton budget mensuel exact pour étudier en France. Loyer, nourriture, transport, CAF — personnalisé par ville.',
    points: [`${VILLES_COUNT} villes couvertes`, 'Estimation CAF si éligible', 'Résultat en 5 questions'],
    cta:    'Calculer mon budget',
    badge:  'Disponible maintenant',
    live:   true,
  },
  {
    id:     'calendrier',
    href:   '/calendrier',
    accent: '#22C55E',
    Icon:   IconCalendar,
    tag:    '02',
    title:  'Calendrier Campus France',
    desc:   'Génère ton planning mois par mois selon ton pays et ta rentrée. TCF, visa, logement CROUS — rien n\'est oublié.',
    points: [`${PAYS_COUNT} pays d'origine`, `${RENTREES_COUNT} rentrées disponibles`, 'PDF envoyé par email'],
    cta:    'Générer mon calendrier',
    badge:  'Disponible maintenant',
    live:   true,
  },
  {
    id:     'comparer',
    href:   '/comparer',
    accent: '#EFB370',
    Icon:   IconBarChart,
    tag:    '03',
    title:  'Comparateur de villes',
    desc:   'Compare 2 ou 3 villes sur le budget, les universités, l\'emploi et la communauté. Recommandation personnalisée en temps réel.',
    points: [`${VILLES_COMPARATEUR_COUNT} villes comparables`, '5 critères clés', 'PDF comparatif par email'],
    cta:    'Comparer les villes',
    badge:  'Disponible maintenant',
    live:   true,
  },
  {
    id:     'assistant',
    href:   '/assistant',
    accent: '#A855F7',
    Icon:   IconAssistant,
    tag:    '04',
    title:  'Assistant IA',
    desc:   'Pose ta question sur le visa, le compte bloqué, la CAF ou le TCF, en français, arabe ou darija. Réponses basées uniquement sur nos guides vérifiés.',
    points: ['Gratuit, sans inscription', 'Français, arabe, darija', 'Basé sur nos guides vérifiés'],
    cta:    "Poser une question",
    badge:  'Disponible maintenant',
    live:   true,
  },
] as const;

// Accent hex → RGB triplet, used to build rgba() strings below. A lookup
// keeps this a one-line-per-color mapping instead of a growing ternary
// chain every time a new tool/accent is added.
const ACCENT_RGB: Record<string, string> = {
  '#014DF8': '1,77,248',
  '#22C55E': '34,197,94',
  '#EFB370': '239,179,112',
  '#A855F7': '168,85,247',
};

export default function ToolsSection() {
  return (
    <section id="outils" aria-label="Outils gratuits DALILI" style={{ padding: 'clamp(56px,8vw,100px) clamp(16px,5vw,80px)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* Section header */}
        <div style={{ textAlign: 'center', marginBottom: 'clamp(40px,6vw,64px)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 16px', border: '1px solid rgba(77,143,255,0.25)', borderRadius: 100, background: 'rgba(77,143,255,0.07)', marginBottom: 18 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4d8fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4d8fff' }}>
              Outils gratuits
            </span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(2rem,5vw,3.2rem)', letterSpacing: '0.04em', color: '#ffffff', margin: '0 0 14px', lineHeight: 1.05 }}>
            Prépare ta rentrée<br />{' '}avec les bons outils
          </h2>
          <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: 'clamp(0.9rem,1.6vw,1rem)', color: 'rgba(255,255,255,0.72)', maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>
            Simulateur de budget, calendrier personnalisé, comparateur de villes, et un assistant IA gratuit et sans inscription qui répond en français, arabe et darija à partir de nos guides vérifiés.
          </p>
        </div>

        {/* Tools grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
          {TOOLS.map((tool) => (
            <div
              key={tool.id}
              style={{
                position:   'relative',
                background: `linear-gradient(160deg, rgba(${ACCENT_RGB[tool.accent]},0.09) 0%, rgba(1,5,16,0.95) 100%)`,
                border:     `1px solid rgba(${ACCENT_RGB[tool.accent]},0.22)`,
                borderRadius: 20,
                overflow:   'hidden',
                display:    'flex',
                flexDirection: 'column',
                opacity:    tool.live ? 1 : 0.7,
              }}
            >
              {/* Top accent bar */}
              <div style={{ height: 3, background: tool.accent, flexShrink: 0 }} />

              <div style={{ padding: 'clamp(24px,3vw,32px)', display: 'flex', flexDirection: 'column', flex: 1 }}>

                {/* Tag + badge */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.6875rem', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.72)' }}>
                    {tool.tag}
                  </span>
                  <span style={{
                    padding:     '3px 10px',
                    borderRadius: 100,
                    background:  tool.live ? `rgba(${ACCENT_RGB[tool.accent]},0.12)` : 'rgba(255,255,255,0.06)',
                    border:      `1px solid rgba(${ACCENT_RGB[tool.accent]},${tool.live ? '0.3' : '0.1'})`,
                    fontFamily:  'var(--font-montserrat)',
                    fontWeight:  700,
                    fontSize:    '0.6875rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase' as const,
                    color:        tool.live ? tool.accent : 'rgba(255,255,255,0.72)',
                  }}>
                    {tool.live ? 'Disponible' : 'Bientôt'}
                  </span>
                </div>

                {/* Icon */}
                <div style={{
                  width:        56, height: 56,
                  borderRadius: 14,
                  background:   `rgba(${ACCENT_RGB[tool.accent]},0.12)`,
                  border:       `1px solid rgba(${ACCENT_RGB[tool.accent]},0.25)`,
                  display:      'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                  boxShadow:    `0 0 24px rgba(${ACCENT_RGB[tool.accent]},0.18)`,
                }}>
                  <tool.Icon size={26} color={tool.accent} />
                </div>

                {/* Title */}
                <h3 style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: 'clamp(1rem,1.8vw,1.15rem)', color: '#ffffff', margin: '0 0 10px', lineHeight: 1.25 }}>
                  {tool.title}
                </h3>

                {/* Description */}
                <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.87rem', color: 'rgba(255,255,255,0.72)', margin: '0 0 20px', lineHeight: 1.7, flex: 1 }}>
                  {tool.desc}
                </p>

                {/* Features */}
                <div style={{ marginBottom: 24 }}>
                  {tool.points.map(pt => (
                    <div key={pt} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={tool.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.82rem', color: 'rgba(255,255,255,0.72)' }}>{pt}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <Link
                  href={tool.href}
                  data-cta={tool.href.slice(1)}
                  data-cta-location="home_tools"
                  style={{
                    display:      'inline-flex',
                    alignItems:   'center',
                    justifyContent: 'center',
                    gap:          8,
                    padding:      '13px 24px',
                    background:    tool.live ? tool.accent : 'rgba(255,255,255,0.06)',
                    border:       `1px solid ${tool.live ? tool.accent : 'rgba(255,255,255,0.1)'}`,
                    borderRadius:  10,
                    fontFamily:   'var(--font-montserrat)',
                    fontWeight:    700,
                    fontSize:     '0.72rem',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase' as const,
                    color:         tool.live ? (tool.accent === '#014DF8' ? '#ffffff' : '#050914') : 'rgba(255,255,255,0.72)',
                    textDecoration: 'none',
                    pointerEvents:  tool.live ? 'auto' : 'none',
                  }}
                >
                  {tool.cta}
                  {tool.live && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  )}
                </Link>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
