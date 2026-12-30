'use client';

import { useEffect, useRef, useState } from 'react';

/** Nombre qui rejoint sa nouvelle valeur en une demi-seconde ; immédiat si les animations sont réduites. */
export function useCount(value: number) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { from.current = value; setShown(value); return; }
    let frame = 0, begin = 0;
    const tick = (now: number) => {
      begin ||= now;
      const t = Math.min(1, (now - begin) / 550);
      from.current = Math.round(start + (value - start) * (1 - (1 - t) ** 4));
      setShown(from.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}
