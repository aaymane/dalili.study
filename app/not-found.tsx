import type { Metadata } from 'next';
import Link from 'next/link';
import PageTop from '@/components/PageTop';
import OpenAssistantButton from '@/components/OpenAssistantButton';

export const metadata: Metadata = { title: 'Page introuvable', robots: { index: false } };

const LINKS = [
  { href: '/pays', label: 'Étudier en France depuis ton pays' },
  { href: '/calendrier', label: 'Les dates limites Campus France' },
  { href: '/blog', label: 'Tous les guides' },
  { href: '/villes', label: 'Choisir ta ville' },
];

export default function NotFound() {
  return (
    <main className="page">
      <PageTop crumbs={[{ label: 'Page introuvable' }]} title="Cette page a raté son vol." lead="L’adresse a changé ou n’existe pas. Voici où tu voulais peut-être aller.">
        <OpenAssistantButton className="top-button" ctaLocation="404">Poser ma question</OpenAssistantButton>
      </PageTop>
      <div className="day"><div className="day-inner">
        <nav className="next-list" aria-label="Pages utiles"><ul>{LINKS.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul></nav>
      </div></div>
    </main>
  );
}
