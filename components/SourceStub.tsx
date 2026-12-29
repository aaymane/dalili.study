interface Props { url: string; site: string; date?: string }

/** Le talon de source : la même forme partout sur le site, pour qu'on reconnaisse une information vérifiée. */
export default function SourceStub({ url, site, date }: Props) {
  return (
    <a className="stub" href={url} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span><b>{site}</b>{date && <small>{date}</small>}</span>
      <span className="stub-go">Voir la source<span className="pass-sr"> (nouvel onglet)</span></span>
    </a>
  );
}
