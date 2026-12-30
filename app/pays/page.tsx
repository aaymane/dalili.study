import Flag from '@/components/Flag';
import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPosts, CLUSTER_MAP } from '@/lib/blog';
import { COUNTRY_PILLARS, depuis } from '@/lib/countries';
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo';

// Hub des piliers « Étudier en France depuis … » (auparavant en 404 alors que les fils d'Ariane
// des pages pays y renvoyaient). Rendu entièrement côté serveur : chaque pilier et ses guides
// sont liés dans le HTML initial.

const TITLE = 'Étudier en France depuis ton pays : guides par nationalité';
const DESCRIPTION =
  "Maroc, Algérie, Tunisie, Sénégal, Côte d'Ivoire, Cameroun, Liban : procédure Campus France, visa étudiant et démarches expliqués pour ta nationalité, avec les guides Dalili vérifiés sur les sources officielles.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/pays` },
  openGraph: {
    title: `${TITLE} | Dalili`,
    description: DESCRIPTION,
    url: `${SITE_URL}/pays`,
    siteName: 'Dalili',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};


export default function PaysHubPage() {
  const posts = getAllPosts();
  const countries = COUNTRY_PILLARS.map((c) => {
    const exclude = new Set([c.path, c.campusFrancePath, c.visaPath]);
    const guides = posts
      .filter((p) => CLUSTER_MAP[p.slug] === c.key && !exclude.has(`/blog/${p.slug}`))
      .slice(0, 4)
      .map((p) => ({ href: `/blog/${p.slug}`, title: p.title }));
    const total = posts.filter((p) => CLUSTER_MAP[p.slug] === c.key).length;
    return { ...c, guides, total };
  });

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Pays', item: `${SITE_URL}/pays` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Étudier en France par pays d’origine',
      itemListElement: countries.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `Étudier en France ${depuis(c.label)}`,
        url: `${SITE_URL}${c.path}`,
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Pays' }]}
          title={<>Étudier en France depuis ton pays</>}
          lead={<>Les démarches pour étudier en France ne sont pas les mêmes selon ta nationalité : procédure Études en France (Campus France), consulat compétent, délais de visa, bourses nationales et équivalences. Choisis ton pays pour suivre le parcours qui correspond à ta situation.</>}
        />
        <div className="day">
        <div className="day-inner">


          <ul className="countries" aria-label="Guides par pays d’origine">
            {countries.map((c) => (
              <li key={c.key}>
                <Link href={c.path} className="country-main"><Flag country={c.key} /><span>{c.label}</span></Link>
                <ul className="lines">
                  <li><Link href={c.path}><span>Le guide complet, étape par étape</span></Link></li>
                  {c.campusFrancePath !== c.path && <li><Link href={c.campusFrancePath}><span>Campus France {c.label}</span></Link></li>}
                  <li><Link href={c.visaPath}><span>Visa étudiant {depuis(c.label)}</span></Link></li>
                </ul>
                {c.guides.length > 0 && (
                  <details className="finder-more">
                    <summary>{c.guides.length > 1 ? `Voir ${c.guides.length} autres guides` : 'Voir un autre guide'}</summary>
                    <ul className="lines">{c.guides.map((g) => <li key={g.href}><Link href={g.href}><span>{g.title}</span></Link></li>)}</ul>
                  </details>
                )}
              </li>
            ))}
          </ul>

          <nav className="next-list" aria-label="Autres pays">
            <h2 className="page-h2">Ton pays n’est pas dans la liste&nbsp;?</h2>
            <p className="page-text">Les étapes communes à tous sont dans nos questions fréquentes. L’assistant répond aussi pour ta nationalité, en français, en arabe ou en darija.</p>
            <ul>
              <li><Link href="/faq/campus-france">Questions sur Campus France</Link></li>
              <li><Link href="/faq/visa-etudiant-france">Questions sur le visa étudiant</Link></li>
              <li><Link href="/calendrier" data-cta="calendrier" data-cta-location="pays_hub">Calendrier Campus France</Link></li>
              <li><Link href="/assistant" data-cta="assistant" data-cta-location="pays_hub">Poser ma question à l’assistant</Link></li>
            </ul>
          </nav>
        </div>
        </div>
      </main>
    </>
  );
}
