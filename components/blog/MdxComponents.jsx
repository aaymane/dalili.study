// Mise en page des articles et des guides : tout le style est dans .prose (app/globals.css).
// Composant serveur : ni 'use client', ni hook.

import RelatedArticles from './RelatedArticles';
import ScrollRegion from '../ScrollRegion';

export function Callout({ children, type = 'info' }) {
  const label = { info: 'Bon à savoir', warning: 'Attention', success: 'Bonne nouvelle' }[type] ?? 'Bon à savoir';
  return (
    <div className={`callout callout--${type}`} role="note">
      <b>{label}</b>
      <div>{children}</div>
    </div>
  );
}

const mdxComponents = {
  table: ({ children }) => (
    <ScrollRegion label="Tableau, à faire défiler si besoin" className="table-scroll">
      <table>{children}</table>
    </ScrollRegion>
  ),
  // Utilisés par les tableaux générés (components/blog/CampusFranceCalendar, CampusFranceFees).
  th: ({ children }) => <th>{children}</th>,
  td: ({ children }) => <td>{children}</td>,
  a: ({ href = undefined, children = null, ...props }) => <a href={href} {...props}>{children}</a>,
  p: ({ children }) => <p>{children}</p>,
  Callout,
  RelatedArticles,
};

export default mdxComponents;
