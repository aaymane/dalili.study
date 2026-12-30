import { CLUSTER_DEFINITIONS, getAllPosts } from '@/lib/blog';
import { CITIES } from '@/lib/cities';
import { COUNTRY_PILLARS } from '@/lib/countries';
import { UNIVERSITIES } from '@/lib/universities';
import { REGULATORY_FIGURES, formatTierValue, getTierAt } from '@/lib/data/regulatory-figures';

/**
 * Plan du site pour les assistants (ChatGPT, Claude, Gemini, Perplexity…), au format proposé par llmstxt.org.
 * Généré depuis les mêmes données que les pages : rien à tenir à jour à la main.
 */
export const revalidate = 86400;

const SITE = 'https://dalili.study';
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
const link = (title: string, path: string, note?: string) => `- [${oneLine(title)}](${SITE}${path})${note ? `: ${oneLine(note)}` : ''}`;
const section = (title: string, lines: string[]) => (lines.length ? `## ${title}\n\n${lines.join('\n')}` : '');

export function GET() {
  const posts = getAllPosts();
  const figures = Object.values(REGULATORY_FIGURES).map((figure) => {
    const tier = getTierAt(figure);
    return `- ${oneLine(figure.label)} : ${formatTierValue(tier)}. Source : ${oneLine(tier.sourceLabel)}, ${tier.source}`;
  });
  const guide = (post: (typeof posts)[number]) => link(post.title, `/blog/${post.slug}`, post.description);

  const body = [
    '# Dalili Study',
    '> Site gratuit et indépendant qui guide les étudiants internationaux, surtout du Maghreb, d’Afrique francophone et du Liban, vers des études en France : Campus France, visa, budget, logement, santé, travail. En français. Chaque montant et chaque date réglementaire porte sa source officielle et sa date de vérification.',
    'Pour citer une information, renvoyer vers la page du guide concerné. Les règles changent souvent : la date de vérification de la page fait foi.',
    section('Outils', [
      link('Calendrier Campus France par pays', '/calendrier', 'dates limites officielles et étapes, mois par mois'),
      link('Simulateur de budget étudiant', '/simulateur', 'coût d’un mois par ville et par logement, sans aide déduite'),
      link('Comparateur de villes', '/comparer'),
      link('Checklist avant et après l’arrivée', '/checklist'),
    ]),
    section('Chiffres officiels en vigueur', figures),
    section('Guides par pays', COUNTRY_PILLARS.map(({ label, path }) => link(`Étudier en France : ${label}`, path))),
    ...Object.entries(CLUSTER_DEFINITIONS).map(([key, { label }]) => section(`Guides : ${label}`, posts.filter((post) => post.cluster === key).map(guide))),
    section('Autres guides', posts.filter((post) => !post.cluster || !(post.cluster in CLUSTER_DEFINITIONS)).map(guide)),
    section('Villes étudiantes', Object.entries(CITIES).map(([slug, city]) => link(`Étudier à ${city.name}`, `/villes/${slug}`))),
    section('Universités', Object.entries(UNIVERSITIES).map(([slug, university]) => link(university.name, `/universites/${slug}`))),
  ].filter(Boolean).join('\n\n');

  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
