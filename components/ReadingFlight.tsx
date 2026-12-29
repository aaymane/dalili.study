'use client';

import { useEffect, useRef } from 'react';

/** L'avion avance sur la ligne du haut à mesure qu'on lit. Seul `transform` change. */
export default function ReadingFlight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, window.scrollY / total) : 0;
      el.style.setProperty('--p', p.toFixed(4));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask); };
  }, []);
  return (
    <div ref={ref} className="flight" aria-hidden="true">
      <span className="flight-line" />
      <span className="flight-plane"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M22 12c0-.8-.7-1.5-1.5-1.5H15L10 2H8l2.5 8.5H5L3.5 8.5H2L3 12l-1 3.5h1.5L5 13.5h5.5L8 22h2l5-8.5h5.5c.8 0 1.5-.7 1.5-1.5Z" /></svg></span>
    </div>
  );
}
