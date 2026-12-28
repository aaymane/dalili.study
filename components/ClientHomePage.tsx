'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import LenisProvider from './LenisProvider';
import HeroSection from './HeroSection';
import type { HomeDeadline } from '@/lib/home-deadlines';

const INTRO_KEY = 'dalili_intro_done';
/** Au-delà de ce délai avant hydratation, l'intro ferait attendre un visiteur déjà ralenti. */
const INTRO_MAX_START_MS = 1500;

function SectionDivider() {
  return (
    <div style={{ padding: '0 clamp(16px,5vw,80px)' }}>
      <div style={{
        height: 1,
        background: 'linear-gradient(90deg, transparent 0%, rgba(1,77,248,0.18) 25%, rgba(77,143,255,0.12) 50%, rgba(1,77,248,0.18) 75%, transparent 100%)',
        position: 'relative',
      }}>
        <div aria-hidden="true" style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%,-50%)',
          width: 4, height: 4, borderRadius: '50%',
          background: 'rgba(77,143,255,0.55)',
          boxShadow: '0 0 8px rgba(77,143,255,0.7), 0 0 16px rgba(1,77,248,0.3)',
        }} />
      </div>
    </div>
  );
}

// LenisProvider and HeroSection are imported normally (not dynamic/ssr:false) so their
// markup — including the hero image that's the page's actual LCP element — is present in
// the server-rendered HTML instead of only appearing once a lazy JS chunk mounts client-side.
// Both are safe to render on the server: LenisProvider is a pass-through (`<>{children}</>`,
// all its logic lives in a useEffect) and HeroSection's window/DOM access is effect-only too.
//
// IntroAnimation stays ssr:false/lazy on purpose: its whole choreography (flying logo pieces,
// particles, glow) is driven by Framer Motion `initial`/`animate` props, which Framer Motion
// does NOT apply during SSR — only once React hydrates and its own JS runs. SSR'ing it made
// everything paint in its final resting position first, then visibly snap back to the true
// "initial" state before replaying — a jarring flash, not a fix. The IntroCover below (plain
// CSS, no Framer Motion) is what actually prevents the real page from flashing through while
// this lazy chunk loads.
const IntroAnimation  = dynamic(() => import('./IntroAnimation'),  { ssr: false }) as React.ComponentType<{ onComplete: () => void }>;
// The sections below are SSR-enabled (no `ssr: false`) on purpose: each one carries real,
// keyword-rich headings and body copy (tools, journey steps, testimonials, partners, FAQ,
// blog previews) that must be present in the server-rendered HTML for Google/crawlers to
// read — previously all nine were client-only, so none of that text or heading structure
// ever reached the initial HTML. They stay wrapped in `dynamic()` (not a plain import) purely
// for code-splitting: the JS chunk still loads lazily post-hydration, only the HTML is eager.
// Each was audited for SSR-safety: GSAP/ScrollTrigger and Framer Motion are SSR-safe (same
// pattern already proven by HeroSection above), and all window/document access lives inside
// useEffect/handlers, never at module or render scope. All content stays invisible on first
// paint regardless — the shared `opacity: revealed ? 1 : 0` wrapper below still gates them
// until the intro finishes, so this changes nothing visually.
const ProblemSection  = dynamic(() => import('./ProblemSection'));
const JourneySection  = dynamic(() => import('./JourneySection'));
const FeaturesSection       = dynamic(() => import('./FeaturesSection'));
const TrustSection          = dynamic(() => import('./TrustSection'));
const PartnersSection       = dynamic(() => import('./PartnersSection'));
const ToolsSection          = dynamic(() => import('./ToolsSection'));
const FAQSection            = dynamic(() => import('./FAQSection'));
const BlogPreviewSection    = dynamic(() => import('./BlogPreviewSection'));
const EmailCapture          = dynamic(() => import('./EmailCapture'));

interface HomePageProps {
  guidesCount: number;
  universitesCount: number;
  villesCount: number;
  /** e.g. "juillet 2026" — derived from the most recently updated blog post. */
  guidesUpdatedLabel?: string;
  /** Pays aux dates Campus France publiées (lib/data/campus-france-calendar.ts). */
  calendarCountries: number;
  /** Dernier relevé du calendrier Campus France (AAAA-MM-JJ). */
  calendarVerifiedAt: string;
  /** Dates limites par pays, pour le billet du premier écran. */
  deadlines: HomeDeadline[];
  rentreeLabel: string;
}

export default function ClientHomePage({ guidesCount, universitesCount, villesCount, guidesUpdatedLabel, calendarCountries, calendarVerifiedAt, deadlines, rentreeLabel }: HomePageProps) {
  const [revealed, setRevealed] = useState(false);
  const [intro, setIntro] = useState<'pending' | 'playing' | 'played' | 'skipped'>('pending');
  const coverRef = useRef<HTMLDivElement>(null);

  // Skip intro animation on back-navigation / soft re-renders.
  // Only show it once per browser session (clears on tab close / hard refresh),
  // and never when the page took too long to become interactive (slow network or phone)
  // or when the cover has already started to fade: the intro would hide a page being read.
  useEffect(() => {
    const uncovered = coverRef.current !== null && getComputedStyle(coverRef.current).opacity !== '1';
    if (sessionStorage.getItem(INTRO_KEY) || uncovered || performance.now() > INTRO_MAX_START_MS) {
      setRevealed(true);
      setIntro('skipped');
    } else {
      setIntro('playing');
    }
  }, []);

  const handleRevealComplete = useCallback(() => {
    sessionStorage.setItem(INTRO_KEY, '1');
    setRevealed(true);
    setIntro('played');
  }, []);

  return (
    <>
      {/* Plain CSS cover, present from the very first HTML byte (no Framer Motion, no
          effect-gated state) — hides the real page while IntroAnimation's own lazy chunk
          is still loading. `revealed` starts false on both server and client, so this
          renders immediately and unmounts the instant IntroAnimation calls onComplete
          (or the skip-intro effect fires for a returning visitor), handing off seamlessly
          to whichever is already covering the screen at that point.
          The CSS class fades it out on its own when JavaScript is late or never runs, so a
          slow phone reads the hero promise right away; once the intro plays, it stays put. */}
      {!revealed && (
        <div
          ref={coverRef}
          aria-hidden="true"
          className="dalili-intro-cover"
          style={{ position: 'fixed', inset: 0, zIndex: 9998, background: '#040d1e', animation: intro === 'playing' ? 'none' : undefined }}
        />
      )}

      {intro !== 'skipped' && <IntroAnimation onComplete={handleRevealComplete} />}

      {/* Lenis enabled only after logo reveal (avoids freeze/conflict) */}
      <LenisProvider enabled={revealed}>
        <main style={{ position: 'relative', zIndex: 2 }}>
          {/* Rendered immediately (not opacity-gated behind `revealed`) so the hero —
              including its title, the page's LCP element — can paint as soon as
              it's ready instead of waiting for the intro to finish. The intro's own opaque
              fixed overlay covers it in the meantime, so nothing changes visually. */}
          <HeroSection revealed={revealed} intro={intro} deadlines={deadlines} rentreeLabel={rentreeLabel} verifiedAt={calendarVerifiedAt} />

          <div className={revealed ? undefined : 'dalili-late-reveal'} style={{
            opacity: revealed ? 1 : 0,
            transition: 'opacity 0.45s ease',
            minHeight: '100vh',
          }}>

            {/* Trust bar */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 'clamp(16px,3vw,40px)',
              padding: 'clamp(14px,2vw,20px) clamp(16px,5vw,40px)',
              borderTop: '1px solid rgba(255,255,255,0.06)',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              flexWrap: 'wrap',
            }}>
              {[
                { value: String(guidesCount), label: 'guides publiés' },
                { value: String(universitesCount), label: 'universités couvertes' },
                { value: String(villesCount), label: 'villes décryptées' },
                { value: '24/7', label: 'assistant IA gratuit' },
              ].map(stat => (
                <div key={stat.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(1.4rem,2.5vw,1.8rem)', letterSpacing: '0.06em', color: '#4d8fff', lineHeight: 1 }}>{stat.value}</span>
                  <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.92)' }}>{stat.label}</span>
                </div>
              ))}
            </div>

            <SectionDivider />
            <ToolsSection />
            <SectionDivider />
            <ProblemSection guidesCount={guidesCount} villesCount={villesCount} />
            <SectionDivider />
            <JourneySection />
            <SectionDivider />
            <FeaturesSection guidesCount={guidesCount} guidesUpdatedLabel={guidesUpdatedLabel} />
            <SectionDivider />
            <TrustSection calendarCountries={calendarCountries} calendarVerifiedAt={calendarVerifiedAt} />
            <SectionDivider />
            <PartnersSection />
            <SectionDivider />
            <FAQSection />
            <SectionDivider />
            <BlogPreviewSection />
            <SectionDivider />
            <div id="waitlist">
              <EmailCapture />
            </div>
          </div>
        </main>

        {/* Footer : fourni par app/layout.tsx (SiteFooter, rendu côté serveur) */}
      </LenisProvider>
    </>
  );
}
