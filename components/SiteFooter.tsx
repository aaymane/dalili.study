// Footer global, rendu côté serveur : les liens de structure (piliers pays, villes, outils, guides)
// sont présents dans le HTML initial de toutes les pages publiques, ce qui permet à Google de
// découvrir et de relier les pages pays, villes et outils sans exécuter de JavaScript.
// Le bandeau et la barre du bas restent ceux de components/Footer.jsx (design inchangé).

import Link from 'next/link';
import Footer from '@/components/Footer';
import { COUNTRY_PILLARS } from '@/lib/countries';
import { CITIES } from '@/lib/cities';

interface FooterLink { href: string; label: string }
interface FooterColumn { title: string; links: FooterLink[] }

const cityLinks: FooterLink[] = Object.values(CITIES)
  .map((c) => ({ href: `/villes/${c.slug}`, label: c.name }))
  .sort((a, b) => a.label.localeCompare(b.label, 'fr'));

const COLUMNS: FooterColumn[] = [
  {
    title: 'Étudier depuis',
    links: [
      { href: '/pays', label: 'Tous les pays' },
      ...COUNTRY_PILLARS.map((c) => ({ href: c.path, label: c.label })),
    ],
  },
  {
    title: 'Outils Dalili',
    links: [
      { href: '/assistant', label: 'Assistant IA (FR · AR · darija)' },
      { href: '/simulateur', label: 'Simulateur de budget' },
      { href: '/calendrier', label: 'Calendrier Campus France' },
      { href: '/comparer', label: 'Comparateur de villes' },
      { href: '/checklist', label: 'Checklist d’arrivée (PDF)' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { href: '/blog', label: 'Tous les guides' },
      { href: '/faq/campus-france', label: 'FAQ Campus France' },
      { href: '/faq/visa-etudiant-france', label: 'FAQ visa étudiant' },
      { href: '/faq/logement-etudiant-france', label: 'FAQ logement' },
      { href: '/faq/budget-etudiant-france', label: 'FAQ budget' },
      { href: '/faq/arrivee-france-etudiant', label: 'FAQ arrivée en France' },
      { href: '/universites', label: 'Universités' },
    ],
  },
  {
    title: 'Dalili',
    links: [
      { href: '/a-propos', label: 'À propos' },
      { href: '/stats', label: 'Chiffres clés' },
      { href: '/partenaires', label: 'Partenaires' },
      { href: '/contact', label: 'Contact' },
    ],
  },
];

export default function SiteFooter() {
  return (
    <Footer>
      <nav aria-label="Plan du site" className="site-footer-nav">
        <div className="site-footer-grid">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="site-footer-title">{col.title}</p>
              <ul className="site-footer-list">
                {col.links.map((l) => (
                  <li key={l.href}><Link href={l.href} prefetch={false}>{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="site-footer-cities">
          <p className="site-footer-title">
            <Link href="/villes" prefetch={false}>Villes étudiantes</Link>
          </p>
          <ul className="site-footer-inline">
            {cityLinks.map((l) => (
              <li key={l.href}><Link href={l.href} prefetch={false}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </nav>
    </Footer>
  );
}
