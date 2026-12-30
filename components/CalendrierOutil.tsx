'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { PAYS_INFO, RENTREES, genererCalendrier, type CalendrierStep, type Urgence } from '@/lib/calendrier-data';
import { trackToolStart, trackToolComplete } from '@/lib/analytics';
import ToolPdfForm, { PDF_FORM_CSS, useToolPdfForm } from '@/components/ToolPdfForm';
import Flag from '@/components/Flag';
import Flap from '@/components/Flap';
import { CRAFT, pitch } from '@/lib/craft';
import { saveTrip, useTrip } from '@/lib/trip';

const PAYS_LIST = [
  { slug: 'maroc', label: 'Maroc', from: 'le Maroc' }, { slug: 'algerie', label: 'Algérie', from: 'l’Algérie' },
  { slug: 'tunisie', label: 'Tunisie', from: 'la Tunisie' }, { slug: 'senegal', label: 'Sénégal', from: 'le Sénégal' },
  { slug: 'cote-ivoire', label: 'Côte d’Ivoire', from: 'la Côte d’Ivoire' }, { slug: 'cameroun', label: 'Cameroun', from: 'le Cameroun' },
  { slug: 'liban', label: 'Liban', from: 'le Liban' }, { slug: 'autre', label: 'Autre pays', from: 'ton pays' },
];
const RENTREE_LIST = [
  { slug: 'septembre-2027', label: 'Septembre 2027', sub: 'Dates officielles 2027' },
  { slug: 'septembre-2028', label: 'Septembre 2028', sub: 'Dates indicatives' },
];
const URGENCE_LABEL: Record<Urgence, string> = { rouge: 'Urgent', orange: 'Important', vert: '' };
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const typo = (text: string) => text.replace(/'/g, '’').replace(/ — /g, ', ').replace(/ ([?!:;%€])/g, '\u00a0$1');

/** « Décembre 2026 à mars 2027 » → premier et dernier mois, en nombre de mois. */
const span = (label: string) => {
  const found = label.toLowerCase().split(' à ').map((part) => { const [month, year] = part.trim().split(' '); return Number(year) * 12 + MONTHS.indexOf(month); });
  return { from: found[0], to: found[found.length - 1] };
};
/** Place d'une étape par rapport au mois du visiteur (`now` absent avant l'affichage). */
const when = (label: string, now: number | null) => {
  if (now === null) return { state: 'next', text: '' };
  const { from, to } = span(label);
  // Une étape commencée reste à faire si elle ne l'est pas : on dit depuis quand, jamais « trop tard ».
  if (to < now) return { state: 'past', text: `Il y a ${now - to} mois` };
  if (from <= now) return { state: 'now', text: 'Ce mois-ci' };
  return { state: 'next', text: from - now === 1 ? 'Le mois prochain' : `Dans ${from - now} mois` };
};

function Step({ step, now, next }: { step: CalendrierStep; now: number | null; next: boolean }) {
  const time = when(step.mois, now);
  const link = step.lien?.url.replace('https://dalili.study', '');
  return (
    <li data-state={time.state} data-urgence={step.urgence}>
      {/* Natif : repliée, l'explication reste dans la page. */}
      <details open={next || undefined}>
        <summary>
          <span className="runway-when">{step.mois}{next && <b>À faire maintenant</b>}{!next && time.state === 'next' && URGENCE_LABEL[step.urgence] && <em>{URGENCE_LABEL[step.urgence]}</em>}</span>
          <h3>{typo(step.action)}</h3>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </summary>
        <div>
          <p>{typo(step.description)}</p>
          {step.lien && link && (link.startsWith('/')
            ? <Link href={link}>{typo(step.lien.label)}</Link>
            : <a href={link} target="_blank" rel="noopener noreferrer">{typo(step.lien.label)}<span className="pass-sr"> (nouvel onglet)</span></a>)}
        </div>
      </details>
    </li>
  );
}

/** Hauteur de la route (0 en bas, 1 en haut) quand l'avion a fait la part `t` du voyage. */
const climb = (t: number) => 4 * t * (1 - t) * 0.86 + 0.06;
const ROUTE = `M${Array.from({ length: 49 }, (_, i) => `${((i / 48) * 100).toFixed(2)} ${((1 - climb(i / 48)) * 100).toFixed(2)}`).join('L')}`;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * L'année est un vol : on fait glisser l'avion, le ciel passe de la nuit au jour et l'étape s'affiche.
 * Un curseur natif porte le clavier et les lecteurs d'écran ; la liste complète suit, en clair.
 * Le Maroc sert d'exemple tant qu'aucun pays n'est choisi.
 */
export default function CalendrierOutil({ title, note }: { title: ReactNode; note: ReactNode }) {
  const trip = useTrip();
  const pays = PAYS_LIST.find((item) => item.slug === trip.country)?.slug ?? 'maroc';
  const [rentree, setRentree] = useState('septembre-2027');
  const [now, setNow] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const deck = useRef<HTMLElement>(null);
  const route = useRef<HTMLDivElement>(null);
  /** L'avion : position affichée et visée (0 à 1), sens (1 vers la rentrée, -1 en arrière), point où il a changé de sens, élan. */
  const fly = useRef({ at: 0, goal: 0, frame: 0, last: 0, face: 1, side: 1, edge: 0, pull: 0 });
  const dragging = useRef(false);

  const steps = genererCalendrier(pays, rentree);
  const end = steps.length - 1;
  const from = PAYS_LIST.find((item) => item.slug === pays)?.from;
  const pdf = useToolPdfForm({ tool: 'calendrier', endpoint: '/api/calendrier', payload: () => ({ pays, rentree }) });
  const coming = now === null ? 0 : Math.max(0, steps.findIndex((item) => when(item.mois, now).state !== 'past'));

  const draw = useCallback(() => {
    const box = route.current, state = fly.current, { at, face } = state;
    if (!box || !deck.current) return;
    const w = box.clientWidth, h = box.clientHeight;
    const slope = Math.atan2(-(climb(Math.min(1, at + 0.01)) - climb(Math.max(0, at - 0.01))) * h, 0.02 * w);
    deck.current.style.setProperty('--p', at.toFixed(4));
    const plane = box.querySelector<HTMLElement>('.route-fly')!;
    const way = face < 0 ? -1 : 1;
    // Comme un vrai avion : il lève le nez quand il accélère, et s'incline dans le demi-tour.
    const bank = 1 - Math.abs(face);
    const aim = (pitch(slope * way) - 0.16 * Math.tanh(state.pull * 2.4) - 0.3 * bank) * way;
    plane.dataset.way = way < 0 ? 'back' : 'on';
    plane.style.transform = `translate3d(${(at * w).toFixed(2)}px, ${((1 - climb(at)) * h).toFixed(2)}px, 0) rotate(${aim.toFixed(4)}rad) scale(${(Math.max(0.14, Math.abs(face)) * (1 + bank * 0.1)).toFixed(3)}, ${(1 + bank * 0.1).toFixed(3)})`;
  }, []);
  const go = useCallback((goal: number) => {
    const state = fly.current;
    state.goal = goal;
    if (calm()) { state.at = goal; state.face = state.side = 1; state.pull = 0; draw(); return; }
    if (state.frame) return;
    state.last = 0;
    const loop = (time: number) => {
      const dt = state.last ? Math.min(time - state.last, 64) : 16.7;
      state.last = time;
      const gap = state.goal - state.at, before = state.at;
      // Sous le doigt, l'avion colle ; lâché, il glisse jusqu'à l'étape. Même ressenti à 60 et 120 Hz.
      state.at = Math.abs(gap) < 0.0004 ? state.goal : state.at + gap * (1 - Math.exp(-dt / (dragging.current ? 32 : 170)));
      // Revenir en arrière de plus d'une étape : l'avion fait demi-tour. Arrivé, il se remet face à la rentrée.
      state.edge = state.side > 0 ? Math.max(state.edge, state.at) : Math.min(state.edge, state.at);
      const arrived = state.at === state.goal && !dragging.current;
      if (arrived ? state.side < 0 : Math.abs(state.at - state.edge) > 0.09) { state.side = arrived ? 1 : -state.side; state.edge = state.at; }
      state.pull += ((Math.abs(state.at - before) / dt) * 1000 - state.pull) * (1 - Math.exp(-dt / 160));
      if (state.pull < 0.004) state.pull = 0;
      const swing = state.side - state.face;
      state.face = Math.abs(swing) < 0.01 ? state.side : state.face + swing * (1 - Math.exp(-dt / 120));
      draw();
      state.frame = state.at === state.goal && state.face === state.side && !state.pull ? 0 : requestAnimationFrame(loop);
    };
    state.frame = requestAnimationFrame(loop);
  }, [draw]);

  useEffect(() => { const today = new Date(); setNow(today.getFullYear() * 12 + today.getMonth()); }, []);
  // À l'arrivée et à chaque changement de pays : l'avion décolle et rejoint l'étape du moment.
  useEffect(() => { if (now === null) return; setIndex(coming); go(coming / end); }, [now, coming, end, go]);
  useEffect(() => {
    const state = fly.current;
    draw();
    window.addEventListener('resize', draw);
    return () => { window.removeEventListener('resize', draw); cancelAnimationFrame(state.frame); state.frame = 0; };
  }, [draw]);

  const show = (nextRentree: string, nextPays = pays) => {
    trackToolStart('calendrier');
    trackToolComplete('calendrier', `${nextPays}:${nextRentree}`);
    pdf.reset();
    setRentree(nextRentree);
  };
  const choose = (slug: string) => { saveTrip({ country: slug }); show(rentree, slug); };
  const stop = (i: number) => { const at = Math.min(end, Math.max(0, i)); setIndex(at); go(at / end); };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const box = route.current!.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setIndex(Math.round(t * end));
    go(t);
  };
  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    drag(event);
  };
  const onUp = () => { if (!dragging.current) return; dragging.current = false; go(Math.round(fly.current.goal * end) / end); };

  const at = Math.min(index, end);
  const step = steps[at];
  const time = when(step.mois, now);
  const [month, year] = step.mois.split(' à ')[0].split(' ');
  const link = step.lien?.url.replace('https://dalili.study', '');

  return (
    <>
      <style>{PDF_FORM_CSS}</style>
      <header className="deck" ref={deck}>
        <i className="sky-dawn" aria-hidden="true" /><i className="sky-day" aria-hidden="true" /><i className="sky-stars" aria-hidden="true" />
        <div className="deck-in">
          <div className="deck-head">
            <nav className="crumbs" aria-label="Fil d’Ariane"><Link href="/">Accueil</Link><span><span aria-hidden="true">/</span><span aria-current="page">Calendrier Campus France</span></span></nav>
            <h1 className="top-title">{title}</h1>
          </div>
          <div className="top-countries" role="group" aria-label="Ton pays">
            {PAYS_LIST.map((item) => (
              <button key={item.slug} type="button" className="hero-country" aria-pressed={pays === item.slug} onClick={() => choose(item.slug)}>
                <Flag country={item.slug} />{item.label}
              </button>
            ))}
          </div>

          <div className="deck-route" onPointerDown={onDown} onPointerMove={(event) => { if (dragging.current) drag(event); }} onPointerUp={onUp} onPointerCancel={onUp}>
            <div ref={route} aria-hidden="true">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={ROUTE} className="route-todo" /></svg>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="route-done"><path d={ROUTE} /></svg>
              {steps.map((item, i) => (
                <i key={`${item.mois}-${i}`} data-past={i <= at} data-now={now !== null && i === coming} style={{ left: `${(i / end) * 100}%`, top: `${(1 - climb(i / end)) * 100}%` }} />
              ))}
              <span className="route-fly">
                {/* eslint-disable-next-line @next/next/no-img-element -- petites images déjà prêtes */}
                <img src={CRAFT.droite} alt="" width={420} height={212} draggable={false} /><img src={CRAFT.gauche} alt="" width={420} height={212} draggable={false} />
              </span>
              <small>{steps[0].mois.split(' à ')[0]}</small><small>{steps[end].mois.split(' à ').pop()}</small>
            </div>
            <input type="range" min={0} max={end} step={1} value={at} onChange={(event) => stop(Number(event.target.value))} aria-label="Avancer dans l’année" aria-valuetext={`${step.mois}, ${typo(step.action)}`} />
          </div>

          <p className="deck-hint">Fais glisser l’avion pour parcourir ton année.</p>
          <div className="deck-card">
            <p className="deck-month"><span className="pass-sr">{step.mois}</span><Flap text={month} /> <span aria-hidden="true">{year}</span></p>
            <div className="deck-step">
              <div>
                <p className="deck-when">Étape {at + 1} sur {steps.length}{time.text && <b data-now={at === coming}>{at === coming ? 'À faire maintenant' : time.text}</b>}</p>
                <h2 key={at}>{typo(step.action)}</h2>
                {step.lien && link && (link.startsWith('/')
                  ? <Link href={link}>{typo(step.lien.label)}</Link>
                  : <a href={link} target="_blank" rel="noopener noreferrer">{typo(step.lien.label)}<span className="pass-sr"> (nouvel onglet)</span></a>)}
              </div>
              <div className="deck-move">
                <button type="button" onClick={() => stop(at - 1)} disabled={at === 0} aria-label="Étape précédente"><Arrow back /></button>
                <button type="button" onClick={() => stop(at + 1)} disabled={at === end} aria-label="Étape suivante"><Arrow /></button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="day">
        <div className="runway-wrap" id="calendrier-result">
          <div className="runway-head">
            <h2 className="big-h2">Toute ton année, depuis {from}</h2>
            <div className="switch" role="group" aria-label="Ta rentrée">
              {RENTREE_LIST.map((item) => (
                <button key={item.slug} type="button" aria-pressed={rentree === item.slug} onClick={() => show(item.slug)}>{item.label}</button>
              ))}
            </div>
            <p aria-live="polite">{steps.length} étapes. {rentree === 'septembre-2027' ? note : 'Dates indicatives.'}</p>
          </div>
          <ol key={`${pays}-${rentree}`} className="runway-steps">
            {steps.map((item, i) => <Step key={`${item.mois}-${i}`} step={item} now={now} next={now !== null && i === coming} />)}
          </ol>
          <ToolPdfForm
            {...pdf.slot('full', 'below_steps')} idPrefix="cal" title="Reçois ce calendrier en PDF"
            description={`Tes ${steps.length} étapes, ${typo(PAYS_INFO[pays]?.label ?? '')}, ${RENTREES[rentree]?.label ?? ''}, avec les liens officiels cliquables.`}
          />
        </div>
      </div>
    </>
  );
}

const Arrow = ({ back = false }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}><path d="M4 12h15M13 5.5 19.5 12 13 18.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
