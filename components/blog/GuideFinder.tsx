'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import PageTop from '../PageTop';
import type { PostMeta } from '@/lib/blog-client';
import { CLUSTER_DEFINITIONS } from '@/lib/blog-client';
import Flag from '../Flag';
import { saveTrip, useTrip } from '@/lib/trip';
import SearchField, { matches } from '../SearchField';

type Guide = Pick<PostMeta, 'slug' | 'title' | 'excerpt' | 'category' | 'readTime' | 'cluster' | 'thumbnail'>;

const COUNTRIES = [
  { key: 'maroc', label: 'Maroc' }, { key: 'algerie', label: 'Algérie' }, { key: 'tunisie', label: 'Tunisie' },
  { key: 'senegal', label: 'Sénégal' }, { key: 'cote-ivoire', label: 'Côte d’Ivoire' }, { key: 'cameroun', label: 'Cameroun' }, { key: 'liban', label: 'Liban' },
];
const FROM: Record<string, string> = { maroc: 'du Maroc', algerie: 'd’Algérie', tunisie: 'de Tunisie', senegal: 'du Sénégal', 'cote-ivoire': 'de Côte d’Ivoire', cameroun: 'du Cameroun', liban: 'du Liban' };
/** Les thèmes dans l'ordre où l'étudiant les rencontre. */
const THEMES = [
  { id: 'visa', short: 'Visa', when: 'Avant le départ', title: 'Candidater et demander le visa', keys: ['visa', 'visa-campus-france'] },
  { id: 'logement', short: 'Logement', when: 'Avant le départ', title: 'Trouver un logement', keys: ['logement'] },
  { id: 'argent', short: 'Argent', when: 'Avant et après', title: 'Payer tes études', keys: ['aides', 'banque'] },
  { id: 'papiers', short: 'Papiers', when: 'À l’arrivée', title: 'Régler tes papiers', keys: ['demarches'] },
  { id: 'sante', short: 'Santé', when: 'À l’arrivée', title: 'Te soigner', keys: ['sante'] },
  { id: 'travail', short: 'Travail', when: 'Sur place', title: 'Travailler', keys: ['emploi'] },
  { id: 'vie', short: 'Vie étudiante', when: 'Sur place', title: 'Vivre et étudier ici', keys: ['vie-etudiante'] },
  { id: 'medecine', short: 'Médecine', when: 'Ta filière', title: 'Étudier la médecine', keys: ['medecine'] },
];
/** Mots que l'étudiant tape, absents des titres : ils mènent au bon thème. */
const WORDS: Record<string, string> = {
  logement: 'caution garant visale bail loyer appartement chambre studio colocation crous',
  visa: 'passeport dossier entretien consulat vfs', 'visa-campus-france': 'passeport dossier entretien consulat vfs',
  banque: 'compte rib iban carte virement argent', aides: 'bourse caf apl aide argent',
  demarches: 'ofii titre de séjour préfecture papiers', sante: 'cpam ameli carte vitale mutuelle médecin sécurité sociale',
  emploi: 'job stage alternance travail cv salaire',
};
const typo = (text: string) => text.replace(/'/g, '’').replace(/ ([?!:;%€])/g, '\u00a0$1');

/** Un guide : sa miniature, son titre, son temps de lecture. `first` : visible dès l'arrivée, donc chargée tout de suite. */
function Card({ guide, first = false, wide = false }: { guide: Guide; first?: boolean; wide?: boolean }) {
  return (
    <li>
      <Link href={`/blog/${guide.slug}`} className="guide-card" data-wide={wide || undefined}>
        {guide.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element -- déjà préparée à la bonne taille (scripts/pack-thumbnails.mjs)
          <img src={guide.thumbnail} alt="" width={700} height={394} loading={first ? 'eager' : 'lazy'} decoding="async" draggable={false} />
        )}
        <span className="guide-text">
          <span className="guide-title">{typo(guide.title)}</span>
          {wide && <span className="guide-excerpt">{typo(guide.excerpt)}</span>}
          <small>{guide.readTime} de lecture</small>
        </span>
      </Link>
    </li>
  );
}

/** Un thème : ses guides en miniatures, à faire glisser. Tous les liens sont dans la page, lisibles par Google. */
function Shelf({ id, when, title, guides, flag, first }: { id: string; when: string; title: string; guides: Guide[]; flag?: string; first?: boolean }) {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const read = () => {
      const start = el.scrollLeft < 8, end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      setEdge((now) => (now.start === start && now.end === end ? now : { start, end }));
    };
    read();
    el.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => { el.removeEventListener('scroll', read); window.removeEventListener('resize', read); };
  }, [guides.length]);
  if (guides.length === 0) return null;
  const move = (way: 1 | -1) => rail.current?.scrollBy({ left: way * rail.current.clientWidth * 0.85, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <section className="shelf" id={id} aria-labelledby={`${id}-titre`}>
      <header className="shelf-head">
        <p>{when}</p>
        <h2 id={`${id}-titre`}>{flag && <Flag country={flag} />}{title}</h2>
        {!(edge.start && edge.end) && (
          <div className="shelf-move">
            <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label={`Guides précédents : ${title}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label={`Guides suivants : ${title}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
          </div>
        )}
      </header>
      <ul className="shelf-rail" ref={rail}>{guides.map((guide, i) => <Card key={guide.slug} guide={guide} first={first && i < 2} wide={guides.length === 1} />)}</ul>
    </section>
  );
}

/**
 * Tous les guides sous les yeux, rangés par moment du parcours : une rangée de miniatures par thème.
 * Le pays du billet passe en premier.
 */
export default function GuideFinder({ posts, startSlugs, children }: { posts: Guide[]; startSlugs: string[]; children?: ReactNode }) {
  const [query, setQuery] = useState('');
  const { country } = useTrip();
  const board = useRef<HTMLDivElement>(null);
  const found = query.trim()
    ? posts.filter((post) => matches(query, [post.title, post.excerpt, post.category, post.cluster && CLUSTER_DEFINITIONS[post.cluster]?.label, post.cluster && WORDS[post.cluster]]))
    : [];
  const own = COUNTRIES.find((item) => item.key === country);
  const known = [...THEMES.flatMap((theme) => theme.keys), ...COUNTRIES.map((item) => item.key)];
  const of = (keys: string[]) => posts.filter((post) => post.cluster && keys.includes(post.cluster));

  return (
    <>
      <PageTop slim crumbs={[{ label: 'Guides' }]} title="Trouve ton guide">
        <form className="top-tool" onSubmit={(event) => { event.preventDefault(); board.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }}>
          <SearchField value={query} onChange={setQuery} label="Chercher un guide" placeholder="Visa, logement, TCF…" count={found.length} />
        </form>
        <div className="top-countries" role="group" aria-label="Ton pays">
          {COUNTRIES.map((item) => (
            <button key={item.key} type="button" className="hero-country" aria-pressed={item.key === country} onClick={() => saveTrip({ country: item.key === country ? undefined : item.key })}>
              <Flag country={item.key} />{item.label}
            </button>
          ))}
          <Link href="/pays" className="hero-country"><Flag country="autre" />Autre pays</Link>
        </div>
      </PageTop>
      <div className="board" ref={board}>
        {query.trim() ? (
          found.length > 0
            ? <ul className="guide-grid">{found.map((guide) => <Card key={guide.slug} guide={guide} />)}</ul>
            : <p className="board-none">Rien sur «&nbsp;{query.trim()}&nbsp;» dans nos titres. <Link href="/assistant">Pose ta question à l’assistant</Link></p>
        ) : (
          <>
            <nav className="shelf-nav" aria-label="Thèmes">
              {THEMES.map((theme) => <a key={theme.id} href={`#${theme.id}`}>{theme.short}</a>)}
            </nav>
            {own && <Shelf key={own.key} id={own.key} when="Ton pays" flag={own.key} title={`Partir ${FROM[own.key]}`} guides={of([own.key])} first />}
            {THEMES.map((theme, i) => <Shelf key={theme.id} id={theme.id} when={theme.when} title={theme.title} guides={of(theme.keys)} first={!own && i === 0} />)}
            {COUNTRIES.filter((item) => item !== own).map((item) => <Shelf key={item.key} id={item.key} when="Selon ton pays" flag={item.key} title={`Partir ${FROM[item.key]}`} guides={of([item.key])} />)}
            <Shelf id="autres" when="Et aussi" title="Autres guides" guides={posts.filter((post) => !post.cluster || !known.includes(post.cluster))} />
          </>
        )}
      </div>
      <div className="day">
        <div className="day-inner">
          <h2 className="page-h2">Par où commencer</h2>
          <ul className="guide-grid">{startSlugs.flatMap((slug) => posts.filter((post) => post.slug === slug)).map((guide) => <Card key={guide.slug} guide={guide} />)}</ul>
          {children}
        </div>
      </div>
    </>
  );
}
