'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Photo from '../Photo';
import Link from 'next/link';
import PhotoFade from '../PhotoFade';
import { cityPlace, saveTrip, useTrip } from '@/lib/trip';
import SearchField, { matches } from '../SearchField';

export interface UniRow { slug: string; name: string; city: string; region: string; photo: string; programs: string[]; spec?: string; budget?: string; students: string; jobs: string }

const FIELDS = [
  { label: 'Médecine', words: ['médecine'] }, { label: 'Droit', words: ['droit'] }, { label: 'Informatique', words: ['informatique'] },
  { label: 'Ingénierie', words: ['ingéni'] }, { label: 'Économie', words: ['économ'] }, { label: 'Lettres et langues', words: ['lettres', 'langues'] },
  { label: 'Sport', words: ['staps'] },
];
const inField = (label: string, program: string) =>
  Boolean(FIELDS.find((field) => field.label === label)?.words.some((word) => matches(word, [program])));
const MAX_PICKED = 3;

export default function UniversityList({ unis, children, table }: { unis: UniRow[]; children?: ReactNode; table: ReactNode }) {
  const [query, setQuery] = useState('');
  const [field, setField] = useState<string | null>(null);
  const [active, setActive] = useState(unis[0].slug);
  const [picked, setPicked] = useState<string[]>([]);
  const trip = useTrip();
  const list = useRef<HTMLUListElement>(null);
  const compare = useRef<HTMLElement>(null);

  const rows = unis.filter((uni) =>
    matches(query, [uni.name, uni.city, uni.region, ...uni.programs]) && (!field || uni.programs.some((program) => inField(field, program))));
  const hit = (program: string) => (field && inField(field, program)) || (query.trim().length > 2 && matches(query, [program]));
  const keys = rows.map((uni) => uni.slug).join();

  // La grande photo suit l'université qui passe au milieu de l'écran.
  useEffect(() => {
    const items = list.current?.querySelectorAll('li');
    if (!items?.length) return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((item) => item.isIntersecting);
      if (entry) setActive((entry.target as HTMLElement).dataset.slug!);
    }, { rootMargin: '-42% 0px -56%' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [keys]);
  useEffect(() => { if (keys) setActive((now) => (keys.split(',').includes(now) ? now : keys.split(',')[0])); }, [keys]);

  const toggle = (slug: string) => setPicked((now) => (now.includes(slug) ? now.filter((item) => item !== slug) : [...now, slug].slice(-MAX_PICKED)));
  const sideBySide = (picked.length ? picked : ['universite-de-bordeaux', 'sorbonne-universite']).flatMap((slug) => unis.filter((uni) => uni.slug === slug));
  const toCompare = () => compare.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  return (
    <div className="uni">
      <header className="uni-side">
        <PhotoFade photos={Object.fromEntries(unis.map((uni) => [uni.slug, uni.photo]))} active={active} sizes="140vw" priority tall="(min-width: 900px)" tallSizes="max(47vw, 57vh)" />
        <div className="uni-ask">
          <nav className="crumbs" aria-label="Fil d’Ariane"><Link href="/">Accueil</Link><span><span aria-hidden="true">/</span><span aria-current="page">Universités</span></span></nav>
          <h1 className="top-title">Quelle université en&nbsp;France pour&nbsp;toi&nbsp;?</h1>
          <div className="chips" role="group" aria-label="Que veux-tu étudier ?">
            {FIELDS.map((item) => (
              <button key={item.label} type="button" aria-pressed={field === item.label} onClick={() => setField(field === item.label ? null : item.label)}>{item.label}</button>
            ))}
          </div>
          <SearchField value={query} onChange={setQuery} label="Chercher une université" placeholder="Ville, université ou matière" count={rows.length} />
        </div>
      </header>
      <div className="uni-main day">
          <p className="campus-count" aria-live="polite">
            {rows.length === 0 ? 'Aucune université ne correspond. Essaie une autre matière.' : <>{rows.length} université{rows.length > 1 && 's'}{field && <> en {field.toLowerCase()}</>}</>}
          </p>
            <ul className="campus-list campus" ref={list}>
              {rows.map((uni) => {
                const mine = trip.uni?.slug === uni.slug;
                return (
                <li key={uni.slug} data-lieu data-slug={uni.slug} data-on={uni.slug === active} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setActive(uni.slug); }}>
                  <span className="campus-thumb"><Photo name={uni.photo} sizes="(max-width: 899px) 190px, 1px" /></span>
                  <div className="campus-text">
                    <h2><Link href={`/universites/${uni.slug}`}>{uni.name}</Link></h2>
                    <p>{uni.city}</p>
                    <p className="campus-programs">
                      {[...uni.programs].sort((a, b) => Number(hit(b)) - Number(hit(a))).slice(0, 3).map((program, i) => (
                        <span key={program}>{i > 0 && ', '}{hit(program) ? <mark>{program}</mark> : program}</span>
                      ))}
                    </p>
                  </div>
                  <div className="campus-actions">
                    <button type="button" className="campus-pick" aria-pressed={mine} onClick={() => saveTrip(mine ? { uni: undefined } : { city: cityPlace(uni.city), uni: { slug: uni.slug, name: uni.name } })}>
                      {mine ? 'Sur ton billet' : 'Choisir'}<span className="pass-sr"> {uni.name}</span>
                    </button>
                    <button type="button" aria-pressed={picked.includes(uni.slug)} onClick={() => toggle(uni.slug)}>
                      {picked.includes(uni.slug) ? 'À comparer' : 'Comparer'}<span className="pass-sr"> {uni.name}</span>
                    </button>
                  </div>
                </li>
                );
              })}
            </ul>

          <section className="versus" ref={compare} aria-labelledby="versus">
            <h2 id="versus" className="big-h2">Côte à côte</h2>
            <p className="page-text">{picked.length ? 'Ta sélection.' : <>Un exemple. Touche «&nbsp;Comparer&nbsp;» sur trois universités au plus pour faire la tienne.</>}</p>
            <div className="versus-grid" style={{ '--n': sideBySide.length } as React.CSSProperties}>
              {sideBySide.map((uni) => (
                <article key={uni.slug}>
                  <div className="versus-photo"><Photo name={uni.photo} sizes="(max-width: 899px) 50vw, 400px" /></div>
                  <h3><Link href={`/universites/${uni.slug}`}>{uni.name}</Link></h3>
                  <dl>
                    <div><dt>Points forts</dt><dd>{uni.spec?.replaceAll(' · ', ', ')}</dd></div>
                    <div><dt>Budget par mois, estimé</dt><dd className="versus-num">{uni.budget}</dd></div>
                    <div><dt>Étudiants</dt><dd className="versus-num">{uni.students}</dd></div>
                    <div><dt>En emploi en France 18 mois après un master</dt><dd className="versus-num">{uni.jobs}</dd></div>
                  </dl>
                </article>
              ))}
            </div>
            <p className="page-text">Étudiants et emploi&nbsp;: données ouvertes du ministère de l’Enseignement supérieur, relevées en décembre 2026. Budget&nbsp;: Campus France et ANIL.</p>
            <details className="finder-more"><summary>Voir les {unis.length} universités dans un tableau</summary>{table}</details>
          </section>
          {children}
      </div>
      {picked.length > 0 && (
        <div className="tray" role="status">
          <span>{picked.length} sur {MAX_PICKED}</span>
          <button type="button" onClick={toCompare}>{picked.length > 1 ? 'Comparer' : 'Voir'}</button>
          <button type="button" className="tray-clear" onClick={() => setPicked([])}>Effacer</button>
        </div>
      )}
    </div>
  );
}
