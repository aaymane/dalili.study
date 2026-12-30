import Link from 'next/link';

export interface RelatedArticle { slug: string; title: string }

export default function RelatedArticles({ articles }: { articles: RelatedArticle[] }) {
  if (!articles || articles.length === 0) return null;
  return (
    <nav className="next-list" aria-label="Pour continuer">
      <p className="next-list-title">Pour continuer</p>
      <ul>
        {articles.map(({ slug, title }) => (
          <li key={slug}><Link href={`/blog/${slug}`}>{title}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
