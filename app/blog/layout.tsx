import type { Metadata } from 'next';

// La navigation et le footer sont fournis par app/layout.tsx (rendus côté serveur).
// Ce layout ne les redéclare plus : ils étaient chargés ici en `ssr: false` (absents du HTML
// initial des articles) et la barre de navigation apparaissait en double.

export const metadata: Metadata = {
  title: { template: '%s | Dalili Blog', default: 'Blog | Dalili' },
  description: 'Guides pratiques pour les étudiants internationaux en France : visa, logement, banque, CAF et démarches administratives.',
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: '#010510', minHeight: '100vh', color: '#fff' }}>
      {children}
    </div>
  );
}
