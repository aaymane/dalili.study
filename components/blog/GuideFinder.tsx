'use client';

import { useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import PageTop from '../PageTop';
import type { PostMeta } from '@/lib/blog-client';
import { CLUSTER_DEFINITIONS } from '@/lib/blog-client';
import Flag from '../Flag';
import { saveTrip, useTrip } from '@/lib/trip';
import SearchField, { matches } from '../SearchField';

type Guide = Pick<PostMeta, 'slug' | 'title' | 'excerpt' | 'category' | 'readTime' | 'cluster'>;

const COUNTRIES = [
  { key: 'maroc', label: 'Maroc' }, { key: 'algerie', label: 'Algérie' }, { key: 'tunisie', label: 'Tunisie' },
  { key: 'senegal', label: 'Sénégal' }, { key: 'cote-ivoire', label: 'Côte d’Ivoire' }, { key: 'cameroun', label: 'Cameroun' }, { key: 'liban', label: 'Liban' },
];
const FROM: Record<string, string> = { maroc: 'du Maroc', algerie: 'd’Algérie', tunisie: 'de Tunisie', senegal: 'du Sénégal', 'cote-ivoire': 'de Côte d’Ivoire', cameroun: 'du Cameroun', liban: 'du Liban' };
/** Les thèmes dans l'ordre où l'étudiant les rencontre. */
const THEMES = [
  { id: 'visa', when: 'Avant le départ', title: 'Candidater et demander le visa', keys: ['visa', 'visa-campus-france'] },
  { id: 'logement', when: 'Avant le départ', title: 'Trouver un logement', keys: ['logement'] },
  { id: 'argent', when: 'Avant et après', title: 'Payer tes études', keys: ['aides', 'banque'] },
  { id: 'papiers', when: 'À l’arrivée', title: 'Régler tes papiers', keys: ['demarches'] },
  { id: 'sante', when: 'À l’arrivée', title: 'Te soigner', keys: ['sante'] },
  { id: 'travail', when: 'Sur place', title: 'Travailler', keys: ['emploi'] },
  { id: 'vie', when: 'Sur place', title: 'Vivre et étudier ici', keys: ['vie-etudiante'] },
  { id: 'medecine', when: 'Ta filière', title: 'Étudier la médecine', keys: ['medecine'] },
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

function Row({ guide }: { guide: Guide }) {
  return (
    <li>
      <Link href={`/blog/${guide.slug}`}><span>{typo(guide.title)}</span><small>{guide.readTime}</small></Link>
    </li>
  );
}

/** Une ligne du tableau des départs. Natif : fermée, ses guides restent dans la page et lisibles par Google. */
function Line({ when, title, guides, flag, mine }: { when: string; title: string; guides: Guide[]; flag?: string; mine?: boolean }) {
  if (guides.length === 0) return null;
  return (
    <details className="board-line" data-mine={mine} open={mine || undefined}>
      <summary>
        <span className="board-when">{when}</span>
        <h2>{flag && <Flag country={flag} />}{title}</h2>
        <span className="board-count">{guides.length} guide{guides.length > 1 && 's'}</span>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
      </summary>
      <ul className="lines">{guides.map((guide) => <Row key={guide.slug} guide={guide} />)}</ul>
    </details>
  );
}

/**
 * Le tableau des départs : chaque thème est une ligne, au moment où l'étudiant en a besoin.
 * On touche une ligne, ses guides s'ouvrent sur place. Le pays du billet passe en premier.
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
            ? <ul className="lines">{found.map((guide) => <Row key={guide.slug} guide={guide} />)}</ul>
            : <p className="board-none">Rien sur «&nbsp;{query.trim()}&nbsp;» dans nos titres. <Link href="/assistant">Pose ta question à l’assistant</Link></p>
        ) : (
          <>
            {own && <Line key={own.key} mine when="Ton pays" flag={own.key} title={`Partir ${FROM[own.key]}`} guides={of([own.key])} />}
            {THEMES.map((theme) => <Line key={theme.id} when={theme.when} title={theme.title} guides={of(theme.keys)} />)}
            {COUNTRIES.filter((item) => item !== own).map((item) => <Line key={item.key} when="Selon ton pays" flag={item.key} title={`Partir ${FROM[item.key]}`} guides={of([item.key])} />)}
            <Line when="Et aussi" title="Autres guides" guides={posts.filter((post) => !post.cluster || !known.includes(post.cluster))} />
          </>
        )}
      </div>
      <div className="day">
        <div className="day-inner">
          <h2 className="page-h2">Par où commencer</h2>
          <ul className="lines">{startSlugs.flatMap((slug) => posts.filter((post) => post.slug === slug)).map((guide) => <Row key={guide.slug} guide={guide} />)}</ul>
          {children}
        </div>
      </div>
    </>
  );
}
