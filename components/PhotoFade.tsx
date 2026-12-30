'use client';

import { useEffect, useRef, useState } from 'react';
import Photo from './Photo';

interface Props {
  photos: Record<string, string | undefined>;
  active: string;
  sizes: string;
  priority?: boolean;
  /** Voir components/Photo. */
  tall?: string;
  tallSizes?: string;
  phone?: boolean;
}

/** Une photo du fondu. Déjà dans le cache, elle peut être chargée avant l'écouteur : on vérifie `complete`. */
function Shot({ name, sizes, first, tall, tallSizes, phone, on, onReady }: { name: string; sizes: string; first: boolean; tall?: string; tallSizes?: string; phone?: boolean; on: boolean; onReady: () => void }) {
  const box = useRef<HTMLSpanElement>(null);
  const done = useRef(onReady);
  done.current = onReady;
  useEffect(() => { if (box.current?.querySelector('img')?.complete) done.current(); }, []);
  return <span ref={box} data-on={on}><Photo name={name} sizes={sizes} first={first} tall={tall} tallSizes={tallSizes} phone={phone} loading="eager" onLoad={() => done.current()} /></span>;
}

/**
 * Fondu entre photos plein cadre. Une photo n'est chargée que lorsqu'on la demande, et l'ancienne
 * reste affichée tant que la nouvelle n'est pas prête : jamais de trou noir, même en 3G.
 */
export default function PhotoFade({ photos, active, sizes, priority = false, tall, tallSizes, phone }: Props) {
  const [asked, setAsked] = useState<string[]>([active]);
  const [ready, setReady] = useState<string[]>([]);
  const [shown, setShown] = useState(active);

  useEffect(() => { setAsked((list) => (list.includes(active) ? list : [...list, active])); }, [active]);
  useEffect(() => {
    if (!photos[active] || ready.includes(active)) setShown(active);
  }, [active, ready, photos]);

  return (
    <div className="fade" data-wait={shown !== active} aria-hidden="true">
      {asked.map((key) => {
        const src = photos[key];
        return src ? (
          <Shot key={key} name={src} sizes={sizes} first={priority && key === asked[0]} tall={tall} tallSizes={tallSizes} phone={phone} on={shown === key} onReady={() => setReady((list) => (list.includes(key) ? list : [...list, key]))} />
        ) : <span key={key} className="fade-sky" data-on={shown === key} />;
      })}
    </div>
  );
}
