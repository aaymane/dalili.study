import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import PageTop from '@/components/PageTop';
import ReadingFlight from '@/components/ReadingFlight';
import RelatedArticles from '@/components/blog/RelatedArticles';
import dynamic from 'next/dynamic';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { getAllPosts, getRawPost, extractHeadings, extractFaqItems, getRelatedPosts, getClusterArticles, CLUSTER_MAP, formatDate } from '@/lib/blog';
import mdxComponents, { Callout } from '@/components/blog/MdxComponents';
import ClusterLinks from '@/components/blog/ClusterLinks';
import WaitlistCTA from '@/components/blog/WaitlistCTA';
import KeyFacts from '@/components/blog/KeyFacts';
import AssistantCTA from '@/components/blog/AssistantCTA';
import ToolCTA, { toolsForArticle } from '@/components/blog/ToolCTA';
import CampusFranceFees from '@/components/blog/CampusFranceFees';
import CampusFranceCalendar, { CampusFranceDeadlines } from '@/components/blog/CampusFranceCalendar';
import { notFound } from 'next/navigation';
import { DEFAULT_OG_IMAGE, organizationRef } from '@/lib/seo';

// Client-only components loaded dynamically
const TableOfContents    = dynamic(() => import('@/components/blog/TableOfContents'),    { ssr: false });

const typo = (text: string) => text.replace(/'/g, '’').replace(/ ([?!:;%€])/g, '\u00a0$1');

// ── Static params for all articles ──────────────────────────────
export async function generateStaticParams() {
  return getAllPosts().map(p => ({ slug: p.slug }));
}

// ── Per-article metadata ──────────────────────────────────────────
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const { frontmatter: fm } = getRawPost(params.slug);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';
    const ogImageUrl = `${siteUrl}/blog/${params.slug}/opengraph-image`;
    return {
      title: fm.title,
      description: fm.description,
      alternates: {
        canonical: `${siteUrl}/blog/${params.slug}`,
      },
      openGraph: {
        title: fm.title,
        description: fm.description,
        type: 'article',
        publishedTime: fm.date,
        modifiedTime: fm.updatedDate ?? fm.date,
        authors: [fm.author],
        url: `${siteUrl}/blog/${params.slug}`,
        images: [{ url: ogImageUrl, width: 1200, height: 630, alt: fm.title }],
      },
      twitter: {
        card: 'summary_large_image',
        title: fm.title,
        description: fm.description,
        images: [ogImageUrl],
      },
    };
  } catch {
    return { title: 'Article | Dalili' };
  }
}

// ── Page component ────────────────────────────────────────────────
export default async function ArticlePage({ params }: { params: { slug: string } }) {
  let post;
  try {
    post = getRawPost(params.slug);
  } catch {
    notFound();
  }

  const { frontmatter: fm, content: mdxSource } = post;
  const headings = extractHeadings(mdxSource);
  const mainHeadings = headings.filter(h => h.level === 2);

  const related         = getRelatedPosts(params.slug, 3);
  const clusterSlug     = CLUSTER_MAP[params.slug];
  const clusterArticles = clusterSlug ? getClusterArticles(clusterSlug, params.slug) : [];
  const articleTools    = toolsForArticle(params.slug, clusterSlug, mdxSource);

  // MdxComponents.jsx infers each component's parameter type from destructuring,
  // making optional HTML attributes (children, id, href) appear required.
  // The runtime types are correct — cast to suppress the false TS error.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const components = { ...mdxComponents, Callout, WaitlistCTA, KeyFacts, AssistantCTA, CampusFranceCalendar, CampusFranceDeadlines, CampusFranceFees } as any;

  // CTA contextuel vers l'assistant, inséré juste avant la première section (après l'introduction
  // et l'encadré « Points clés »), sauf si l'article le place lui-même.
  const topicAttr = fm.assistantTopic ? ` topic="${fm.assistantTopic.replace(/"/g, '')}"` : '';
  const sourceWithCta = /<AssistantCTA\b/.test(mdxSource)
    ? mdxSource
    : mdxSource.replace(/\n## /, `\n<AssistantCTA${topicAttr} />\n\n## `);

  const { content } = await compileMDX({
    source: sourceWithCta,
    components,
    options: {
      parseFrontmatter: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug],
      },
    },
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

  // ── JSON-LD schemas ───────────────────────────────────────────────

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: fm.title,
    description: fm.description,
    datePublished: fm.date,
    dateModified: fm.updatedDate ?? fm.date,
    // « Équipe Dalili » est une équipe, pas une personne : on référence l'entité Organization
    // unique (lib/seo.ts). Un auteur nommé sera déclaré en Person quand le frontmatter le précisera.
    author: /^(équipe )?dalili$/i.test(fm.author ?? '') || !fm.author
      ? organizationRef
      : { '@type': 'Person', name: fm.author },
    publisher: organizationRef,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${siteUrl}/blog/${params.slug}` },
    image: fm.thumbnail ? `${siteUrl}${fm.thumbnail}` : DEFAULT_OG_IMAGE.url,
  };

  const faqItems = extractFaqItems(mdxSource);
  const faqSchema = faqItems.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  } : null;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog',    item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: fm.title,  item: `${siteUrl}/blog/${params.slug}` },
    ],
  };

  if (process.env.NODE_ENV === 'development') {
    console.log(`\n[Dalili JSON-LD] /blog/${params.slug}`);
    console.log('── Article ──');
    console.log(JSON.stringify(articleSchema, null, 2));
    if (faqSchema) {
      console.log(`── FAQ (${faqItems.length} questions) ──`);
      console.log(JSON.stringify(faqSchema, null, 2));
    } else {
      console.log('── FAQ — aucune section FAQ trouvée, schema omis ──');
    }
    console.log('── Breadcrumb ──');
    console.log(JSON.stringify(breadcrumbSchema, null, 2));
  }

  return (
    <>
      {/* Article JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {/* FAQ JSON-LD — only rendered when article has a FAQ section */}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      {/* Breadcrumb JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <ReadingFlight />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Guides', href: '/blog' }, { label: fm.category }]}
          title={typo(fm.title)}
          lead={typo(fm.description)}
          note={<>Équipe Dalili<span aria-hidden="true"> · </span>Mis à jour le {formatDate(fm.updatedDate ?? fm.date)}<span aria-hidden="true"> · </span>{fm.readTime} de lecture</>}
          aside={fm.thumbnail && (
            <Image src={fm.thumbnail} alt="" width={960} height={540} sizes="(max-width: 1023px) 1px, 460px" className="top-image" />
          )}
        />

        <div className="day">
          <div className="day-inner read">
            <article className="prose">
              {mainHeadings.length > 2 && (
                <details className="blog-toc-mobile">
                  <summary>Aller à ta question</summary>
                  <ol>
                    {mainHeadings.map(({ id, text }) => (
                      <li key={id}><a href={`#${id}`}>{text}</a></li>
                    ))}
                  </ol>
                </details>
              )}
              {content}
              <ToolCTA tools={articleTools} />
              <ClusterLinks currentSlug={params.slug} articles={clusterArticles} />
              {related.length > 0 && <RelatedArticles articles={related} />}
              <WaitlistCTA />
              <Link href="/blog" className="scene-link">Tous les guides</Link>
            </article>
            {/* Pleine hauteur : sans cela, le sommaire « sticky » n'a pas de course et disparaît au défilement. */}
            <aside className="read-toc">
              <TableOfContents headings={headings} />
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
