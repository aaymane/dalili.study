import Link from 'next/link';
import { PostMeta, CLUSTER_DEFINITIONS, CLUSTER_MAP } from '@/lib/blog';
import { COUNTRY_PILLARS, depuis } from '@/lib/countries';

interface Props { currentSlug: string; articles: PostMeta[] }

/** Les autres guides du même thème, avec le guide complet du pays en premier. */
export default function ClusterLinks({ currentSlug, articles }: Props) {
  const cluster = CLUSTER_MAP[currentSlug];
  const def = cluster ? CLUSTER_DEFINITIONS[cluster] : undefined;
  if (!cluster || !def || articles.length === 0) return null;
  const pillar = COUNTRY_PILLARS.find((c) => c.key === cluster && c.path !== `/blog/${currentSlug}`);
  return (
    <nav className="next-list" aria-label={`Guides ${def.label}`}>
      <p className="next-list-title">{def.label}</p>
      <ul>
        {pillar && <li><Link href={pillar.path}>Guide complet&nbsp;: étudier en France {depuis(pillar.label)}</Link></li>}
        {articles.map((post) => <li key={post.slug}><Link href={`/blog/${post.slug}`}>{post.title}</Link></li>)}
      </ul>
    </nav>
  );
}
