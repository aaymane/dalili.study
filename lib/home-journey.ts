// Étapes de « Ton trajet » (accueil), tirées du parcours relu : lib/content/journey.ts.
// Les textes, échéances et guides ne sont jamais recopiés ici.
import { JOURNEY } from '@/lib/content/journey';
import type { CountryCode } from '@/lib/content/guides';
import { getAllPosts } from '@/lib/blog';
import { PAYS_INFO } from '@/lib/calendrier-data';

export interface HomeStep {
  id: string;
  title: string;
  when: string;
  text: string;
  /** Lien par pays (clé de PAYS_INFO), `default` pour les autres. */
  links: Record<string, { href: string; specific: boolean }>;
}

const typo = (text: string) => text.replace(/'/g, '’').replace(/ ([:?!])/g, '\u00a0$1');

const STEP_IDS = ['ecole', 'campus-france', 'ressources', 'visa', 'logement', 'banque', 'validation-visa', 'caf'] as const;

export function getHomeJourney(countryKeys: string[]): HomeStep[] {
  const posts = new Set(getAllPosts().map((post) => post.slug));
  const href = (slug: string) => (posts.has(slug) ? `/blog/${slug}` : `/pays/${slug}`);

  return STEP_IDS.flatMap((id) => {
    const step = JOURNEY.find((item) => item.id === id);
    if (!step) return [];
    const links: HomeStep['links'] = { default: { href: href(step.guides.default[0]), specific: false } };
    for (const key of countryKeys) {
      const own = step.guides[PAYS_INFO[key]?.flag as CountryCode]?.[0];
      if (own) links[key] = { href: href(own), specific: true };
    }
    return [{ id, title: typo(step.title), when: step.window, text: typo(step.oneLiner), links }];
  });
}
