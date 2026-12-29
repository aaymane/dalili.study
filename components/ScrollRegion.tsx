import type { CSSProperties, ReactNode } from 'react';

interface ScrollRegionProps {
  /** Annoncé par les lecteurs d'écran : ce que contient la zone (ex. « Budget mensuel par ville »). */
  label: string;
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}

/**
 * Zone à défilement horizontal (tableaux larges sur mobile). Le focus clavier est nécessaire
 * pour que les personnes qui n'utilisent ni souris ni doigt puissent aussi la faire défiler.
 */
export default function ScrollRegion({ label, children, style, className }: ScrollRegionProps) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className={className} style={{ overflowX: 'auto', ...style }}>
      {children}
    </div>
  );
}
