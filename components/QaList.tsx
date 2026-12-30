interface Item { q: string; a: string; source?: string }

const typo = (text: string) => text.replace(/'/g, '’').replace(/ ([?!:;%€])/g, '\u00a0$1');

/** Questions et réponses : on lit la liste, on ouvre celle qui nous concerne. Le texte reste dans la page. */
export default function QaList({ items, level: Title = 'h2' }: { items: Item[]; level?: 'h2' | 'h3' }) {
  return (
    <div className="qa">
      {items.map((item) => (
        <details key={item.q}>
          <summary><Title>{typo(item.q)}</Title></summary>
          <p>{typo(item.a)}</p>
          {item.source && <p className="qa-source"><b>Source</b> {typo(item.source)}</p>}
        </details>
      ))}
    </div>
  );
}
