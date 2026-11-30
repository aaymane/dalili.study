import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, ArrowRight } from 'lucide-react';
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

const BLUE = '77,143,255';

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

      <main id="main-content" style={{ paddingTop: 100, paddingBottom: 120, minHeight: '100vh' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 clamp(16px,2vw,32px)' }}>

          {/* Fil d'Ariane */}
          <nav aria-label="Fil d'Ariane" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40, flexWrap: 'wrap' }}>
            <Link href="/" style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.58rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: `rgba(${BLUE},0.6)`, textDecoration: 'none' }}>Accueil</Link>
            <span aria-hidden="true" style={{ color: 'rgba(255,255,255,0.92)', fontSize: '0.6rem' }}>›</span>
            <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.58rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)' }}>Pays</span>
          </nav>

          {/* En-tête */}
          <header style={{ marginBottom: 56 }}>
            <div style={{ display: 'inline-flex', marginBottom: 16, padding: '5px 16px', border: '1px solid rgba(1,77,248,0.28)', borderRadius: 100, background: 'rgba(1,77,248,0.06)' }}>
              <span style={{ fontFamily: 'var(--font-montserrat)', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: `rgba(${BLUE},0.85)`, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={11} strokeWidth={2.5} aria-hidden="true" /> {countries.length} pays couverts
              </span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(3rem,8vw,6.5rem)', lineHeight: 0.9, letterSpacing: '0.03em', color: '#fff', margin: '0 0 16px' }}>
              Étudier en France<br /><span style={{ color: 'rgba(255,255,255,0.88)' }}>depuis ton pays.</span>
            </h1>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 400, fontSize: '1rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.75, margin: 0, maxWidth: 640 }}>
              Les démarches pour étudier en France ne sont pas les mêmes selon ta nationalité : procédure
              Études en France (Campus France), consulat compétent, délais de visa, bourses nationales et
              équivalences. Choisis ton pays pour suivre le parcours qui correspond à ta situation.
            </p>
          </header>

          {/* Piliers pays */}
          <section aria-labelledby="pays-liste">
            <h2 id="pays-liste" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
              Guides par pays d&apos;origine
            </h2>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: 16 }}>
              {countries.map((c) => (
                <li key={c.key} style={{ display: 'flex', flexDirection: 'column', padding: '24px 24px 20px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
                  <Link href={c.path} style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', marginBottom: 14 }}>
                    <span aria-hidden="true" style={{ fontSize: '1.6rem', lineHeight: 1 }}>{c.emoji}</span>
                    <span>
                      <span style={{ display: 'block', fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '1rem', color: '#fff' }}>
                        Étudier en France {depuis(c.label)}
                      </span>
                      <span style={{ display: 'block', fontFamily: 'var(--font-dm-sans)', fontSize: '0.78rem', color: `rgba(${BLUE},0.85)`, marginTop: 2 }}>
                        Guide complet · {c.total} article{c.total > 1 ? 's' : ''} dédié{c.total > 1 ? 's' : ''}
                      </span>
                    </span>
                  </Link>
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    {c.campusFrancePath !== c.path && (
                      <li><Link href={c.campusFrancePath} className="pays-hub-link">Campus France {c.label}</Link></li>
                    )}
                    <li><Link href={c.visaPath} className="pays-hub-link">Visa étudiant {depuis(c.label)}</Link></li>
                    {c.guides.map((g) => (
                      <li key={g.href}><Link href={g.href} className="pays-hub-link">{g.title}</Link></li>
                    ))}
                  </ul>
                  <Link href={c.path} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 18, fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.62rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#4d8fff', textDecoration: 'none' }}>
                    Voir le parcours <ArrowRight size={12} strokeWidth={2.5} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Autres pays */}
          <section style={{ marginTop: 56, padding: '28px clamp(20px,3vw,32px)', borderRadius: 16, border: `1px solid rgba(${BLUE},0.18)`, background: `rgba(${BLUE},0.04)` }}>
            <h2 style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '1.05rem', color: '#fff', margin: '0 0 10px' }}>
              Ton pays n&apos;est pas dans la liste ?
            </h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.92rem', color: 'rgba(255,255,255,0.88)', lineHeight: 1.7, margin: '0 0 16px', maxWidth: 680 }}>
              Les étapes communes à tous les étudiants internationaux sont expliquées dans nos FAQ, et
              l&apos;assistant Dalili répond aux questions propres à ta nationalité, en français, en arabe ou en darija.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 22px' }}>
              <Link href="/faq/campus-france" className="pays-hub-link">FAQ Campus France</Link>
              <Link href="/faq/visa-etudiant-france" className="pays-hub-link">FAQ visa étudiant</Link>
              <Link href="/calendrier" className="pays-hub-link" data-cta="calendrier" data-cta-location="pays_hub">Calendrier Campus France</Link>
              <Link href="/assistant" className="pays-hub-link" data-cta="assistant" data-cta-location="pays_hub">Poser ma question à l&apos;assistant</Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
