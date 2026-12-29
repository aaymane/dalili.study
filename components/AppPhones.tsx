'use client';

import { useState } from 'react';

/** Vrais écrans de l'application (compte de démonstration), rendus sur un téléphone en 3D : public/images/app. */
const SCREENS = [
  { id: 'etapes', tab: 'Tes étapes', alt: 'Accueil de l’application : la prochaine démarche à faire, sous une vue de la Terre' },
  { id: 'papiers', tab: 'Tes papiers', alt: 'Documents rangés par dossier : identité, études, logement, argent' },
  { id: 'mentor', tab: 'Ton mentor', alt: 'Trois mentors proposés, avec leurs prochains créneaux libres' },
  { id: 'dalili', tab: 'Tes questions', alt: 'Dalili répond aux questions à partir des guides vérifiés' },
] as const;
const src = (id: string, pose: 'a' | 'b') => `/images/app/${id}-${pose}.webp`;

export default function AppPhones({ tabs = false }: { tabs?: boolean }) {
  const [active, setActive] = useState(0);
  // Une image n'est chargée qu'au moment où on la demande, puis elle reste prête.
  const [seen, setSeen] = useState<number[]>([0]);
  const behind = (index: number) => (index + 1) % SCREENS.length;

  async function show(index: number) {
    if (index === active) return;
    const next = [src(SCREENS[index].id, 'a'), src(SCREENS[behind(index)].id, 'b')].map((url) => { const image = new Image(); image.src = url; return image.decode().catch(() => undefined); });
    await Promise.all(next);
    setSeen((list) => (list.includes(index) ? list : [...list, index]));
    setActive(index);
  }

  const layer = (pose: 'a' | 'b') => (
    <div className={`duo-${pose}`} aria-hidden={pose === 'b'}>
      {seen.map((index) => {
        const screen = SCREENS[pose === 'a' ? index : behind(index)];
        // eslint-disable-next-line @next/next/no-img-element -- WebP déjà à la bonne taille
        return <img key={index} src={src(screen.id, pose)} alt={pose === 'a' && index === active ? screen.alt : ''} width={pose === 'a' ? 550 : 565} height={pose === 'a' ? 1139 : 1147} loading="lazy" decoding="async" data-on={index === active} />;
      })}
    </div>
  );

  return (
    <div className="duo">
      <div className="duo-stage" onClick={tabs ? () => void show(behind(active)) : undefined}>{layer('b')}{layer('a')}</div>
      {tabs && (
        <div className="duo-tabs" role="group" aria-label="Voir un écran de l’application">
          {SCREENS.map((screen, index) => <button key={screen.id} type="button" aria-pressed={index === active} onClick={() => void show(index)}>{screen.tab}</button>)}
        </div>
      )}
    </div>
  );
}
