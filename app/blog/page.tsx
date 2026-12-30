import { existsSync } from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import { getAllPosts } from '@/lib/blog';
import Link from 'next/link';
import GuideFinder from '@/components/blog/GuideFinder';
import '../voyage.css';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

export const metadata: Metadata = {
  title: 'Blog — Guides pour étudiants internationaux en France 2026',
  description: 'Campus France, visa, logement, CAF, compte bancaire : guides pas à pas pour les étudiants internationaux en France, vérifiés sur les sources officielles.',
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: 'Guides pour étudiants internationaux en France | Dalili',
    description: 'Visa étudiant, logement, CAF, banque, OFII : guides pratiques pour les étudiants du Maghreb en France.',
    url: `${SITE_URL}/blog`,
    siteName: 'Dalili',
    type: 'website',
    images: [{ ...DEFAULT_OG_IMAGE, alt: 'Dalili Blog — Guides étudiants internationaux en France' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Guides pour étudiants internationaux en France | Dalili',
    description: 'Visa étudiant, logement, CAF, banque, OFII : guides pratiques pour les étudiants du Maghreb en France.',
    images: [DEFAULT_OG_IMAGE.url],
  },
};

const START_SLUGS = [
  'visa-etudiant-france-maroc-2026',
  'logement-crous-etudiant-etranger-demande',
  'caf-etudiant-etranger-delais-documents-erreurs',
];

/** Petite version préparée par scripts/pack-thumbnails.mjs ; à défaut, la miniature d'origine. */
const mini = (thumbnail?: string) => {
  const small = thumbnail?.replace('/images/blog/', '/images/blog/mini/');
  return small && existsSync(path.join(process.cwd(), 'public', small)) ? small : thumbnail;
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <main className="page">
      <GuideFinder posts={posts.map(({ slug, title, excerpt, category, readTime, cluster, thumbnail }) => ({ slug, title, excerpt, category, readTime, cluster, thumbnail: mini(thumbnail) }))} startSlugs={START_SLUGS}>
          <nav className="next-list" aria-label="Outils gratuits">
            <p className="next-list-title">Plus rapide qu’un guide</p>
            <ul>
              <li><Link href="/calendrier">Ton calendrier Campus France<small>Quoi faire, mois par mois, selon ton pays</small></Link></li>
              <li><Link href="/simulateur">Ton budget en 6 questions<small>Loyer, repas, transport et aides selon ta ville</small></Link></li>
              <li><Link href="/checklist">La checklist d’arrivée<small>32 démarches à cocher, ou en PDF gratuit</small></Link></li>
            </ul>
          </nav>
      </GuideFinder>
    </main>
  );
}
