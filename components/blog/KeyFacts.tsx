interface KeyFactsProps { f1?: string; f2?: string; f3?: string; f4?: string; f5?: string; source?: string }

/** L'essentiel en haut d'un guide. L'id est cité par l'assistant (/blog/<slug>#points-cles) : ne pas le changer. */
export default function KeyFacts({ f1, f2, f3, f4, f5, source }: KeyFactsProps) {
  const facts = [f1, f2, f3, f4, f5].filter(Boolean) as string[];
  if (facts.length === 0) return null;
  return (
    <aside id="points-cles" className="keyfacts" aria-label="L’essentiel">
      <p className="keyfacts-title">L’essentiel</p>
      <ul>{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      {source && <p className="keyfacts-source"><b>Source</b> {source}</p>}
    </aside>
  );
}
