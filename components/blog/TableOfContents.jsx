'use client';

import { useEffect, useRef, useState } from 'react';

export default function TableOfContents({ headings }) {
  const [activeId, setActiveId] = useState('');
  const navRef = useRef(null);

  useEffect(() => {
    if (!headings.length) return;

    // La zone observée s'étend loin au-dessus de l'écran : chaque titre déjà dépassé reste « visible »,
    // et la section en cours est le dernier d'entre eux, même après un défilement rapide.
    const passed = new Set();
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(e => (e.isIntersecting ? passed.add(e.target.id) : passed.delete(e.target.id)));
        const current = headings.filter(({ id }) => passed.has(id)).pop();
        setActiveId(current?.id ?? '');
      },
      { rootMargin: '1000000px 0px -60% 0px', threshold: 0 },
    );

    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  // Sommaire plus haut que l'écran : garde la section en cours visible, sans faire défiler la page.
  useEffect(() => {
    const nav = navRef.current;
    const link = activeId && nav?.querySelector(`a[href="#${CSS.escape(activeId)}"]`);
    if (!link || nav.scrollHeight <= nav.clientHeight) return;
    nav.scrollTop = link.offsetTop - nav.clientHeight / 2;
  }, [activeId]);

  if (!headings.length) return null;

  return (
    <nav
      ref={navRef}
      aria-label="Table des matières"
      className="blog-toc"
      style={{ position: 'sticky', top: 96, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto', overscrollBehavior: 'contain' }}
    >
      <div style={{
        fontFamily: 'var(--font-montserrat)',
        fontSize: '0.6875rem', fontWeight: 700,
        letterSpacing: '0.12em', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.92)',
        marginBottom: 16,
      }}>
        Sur cette page
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {headings.map(({ id, text, level }) => {
          const isActive = activeId === id;
          return (
            <li key={id} style={{ marginBottom: 2 }}>
              <a
                href={`#${id}`}
                aria-current={isActive ? 'location' : undefined}
                style={{
                  display: 'block',
                  paddingLeft: level === 3 ? 14 : 0,
                  paddingTop: 5, paddingBottom: 5,
                  fontFamily: 'var(--font-dm-sans)',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#4d8fff' : 'rgba(255,255,255,0.75)',
                  textDecoration: 'none',
                  lineHeight: 1.4,
                  borderLeft: `2px solid ${isActive ? '#014DF8' : 'rgba(255,255,255,0.07)'}`,
                  paddingLeft: level === 3 ? 18 : 12,
                  transition: 'color 0.2s, border-color 0.2s',
                }}
                onClick={e => {
                  e.preventDefault();
                  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                  document.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
                  window.history.replaceState(null, '', `#${id}`);
                }}
              >
                {text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
