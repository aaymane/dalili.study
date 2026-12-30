import type { ReactNode } from 'react';
import Photo from './Photo';
import Link from 'next/link';
import { cloudSet } from '@/lib/photo';

interface Props {
  /** Fil d'Ariane après « Accueil » ; le dernier élément est la page elle-même. */
  crumbs: { label: string; href?: string }[];
  title: ReactNode;
  lead?: ReactNode;
  /** Ligne d'information : date de relecture, temps de lecture… */
  note?: ReactNode;
  /** Photo de fond (villes, universités) : nom attendu par components/Photo. */
  photo?: string;
  /** Haut court, sans nuages : l'outil commence dans le premier écran. */
  slim?: boolean;
  /** À droite sur ordinateur, sous le texte sur téléphone : billet, image, bouton. */
  aside?: ReactNode;
  children?: ReactNode;
}

/**
 * Haut de toutes les pages : la nuit, puis les nuages, puis le plein jour où on lit.
 * C'est la traversée de l'accueil, en une image. Aucun JavaScript.
 */
export default function PageTop({ crumbs, title, lead, note, photo, slim, aside, children }: Props) {
  return (
    <header className={`top${photo ? ' top--photo' : ''}${slim ? ' top--slim' : ''}`}>
      {photo && <Photo name={photo} sizes="(max-width: 1023px) 160vw, 100vw" tall="(max-width: 600px) and (orientation: portrait)" phone first className="top-photo" />}
      <div className={`top-inner${aside ? ' top-inner--split' : ''}`}>
        <div>
          <nav className="crumbs" aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>
            {crumbs.map((item) => (
              <span key={item.label}>
                <span aria-hidden="true">/</span>
                {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
              </span>
            ))}
          </nav>
          <h1 className="top-title">{title}</h1>
          {lead && <p className="top-lead">{lead}</p>}
          {note && <p className="top-note">{note}</p>}
          {children}
        </div>
        {aside && <div className="top-aside">{aside}</div>}
      </div>
      {!slim && <div className="top-clouds" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- calque déjà compressé, déjà en cache depuis l'accueil */}
        <img src="/images/accueil/nuages-milieu.webp" srcSet={cloudSet('nuages-milieu', 1200, 2400, 3840)} sizes="(max-width: 767px) 200vw, 118vw" alt="" width={1200} height={420} decoding="async" />
      </div>}
    </header>
  );
}
