'use client';

import { useEffect, useState } from 'react';

interface Item { text: string; note?: string; urgent?: boolean }
interface Phase { title: string; subtitle: string; items: readonly Item[] }

const KEY = 'dalili-checklist';

/** La checklist se coche dans la page. Les cases restent dans ce navigateur, rien n'est envoyé. */
export default function ChecklistBoard({ phases }: { phases: readonly Phase[] }) {
  const [done, setDone] = useState<string[]>([]);
  const all = phases.flatMap((phase) => phase.items.map((item) => item.text));
  const count = done.filter((text) => all.includes(text)).length;

  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]'); if (Array.isArray(saved)) setDone(saved); } catch { /* stockage bloqué : la liste reste utilisable */ }
  }, []);
  const toggle = (text: string) => {
    const next = done.includes(text) ? done.filter((item) => item !== text) : [...done, text];
    setDone(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* idem */ }
  };

  return (
    <div className="check">
      <div className="check-bar" style={{ ['--p' as string]: count / all.length }}>
        <p aria-live="polite"><strong>{count}</strong> sur {all.length}</p>
        <div className="check-line" aria-hidden="true"><i /><span><svg viewBox="0 0 24 24"><path fill="currentColor" d="M22 12c0-.8-.7-1.5-1.5-1.5H15L10 2H8l2.5 8.5H5L3.5 8.5H2L3 12l-1 3.5h1.5L5 13.5h5.5L8 22h2l5-8.5h5.5c.8 0 1.5-.7 1.5-1.5Z" /></svg></span></div>
      </div>
      {phases.map((phase) => (
        <section key={phase.title}>
          <div><h2 className="page-h2">{phase.title}</h2><p>{phase.subtitle}</p></div>
          <ul>
            {phase.items.map((item) => (
              <li key={item.text}>
                <label>
                  <input type="checkbox" checked={done.includes(item.text)} onChange={() => toggle(item.text)} />
                  <span><b>{item.text}</b>{item.urgent && <em>Urgent</em>}{item.note && <small>{item.note}</small>}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
