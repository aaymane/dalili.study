// Encart vers l'outil Dalili le plus utile au thème de l'article (maillage vers les outils, sprint 8).
// Composant serveur : un lien HTML, aucun JavaScript ; `cta_click` est émis par AnalyticsListener
// (data-cta, cta_type = tool). Inséré par app/blog/[slug]/page.tsx après le corps de l'article,
// et sur les pages pays après les dates limites Campus France (location="pays", 03/12/2026).

import Link from 'next/link';

type ToolKey = 'calendrier' | 'simulateur' | 'comparer';

const TOOLS: Record<ToolKey, { href: string; title: string; text: string; label: string }> = {
  calendrier: {
    href: '/calendrier',
    title: 'Quand faire quoi pour ta rentrée 2027 ?',
    text: 'Génère ton calendrier Campus France : dates limites officielles de ton pays, test de français, entretien, visa et arrivée, mois par mois. Gratuit, sans inscription.',
    label: 'Créer mon calendrier',
  },
  simulateur: {
    href: '/simulateur',
    title: 'Combien te coûtera ta vie étudiante ?',
    text: 'Estime ton budget mensuel selon ta ville, ton logement et tes aides (CAF, repas CROUS). Gratuit, sans inscription.',
    label: 'Estimer mon budget',
  },
  comparer: {
    href: '/comparer',
    title: 'Tu hésites entre plusieurs villes ?',
    text: 'Compare jusqu’à trois villes étudiantes : budget, logement, transports et vie étudiante.',
    label: 'Comparer les villes',
  },
};

/** Outil principal, puis outil secondaire, par cluster éditorial (CLUSTER_MAP de lib/blog.ts). */
const BY_CLUSTER: Record<string, readonly ToolKey[]> = {
  'visa-campus-france': ['calendrier'],
  maroc: ['calendrier', 'simulateur'],
  algerie: ['calendrier', 'simulateur'],
  tunisie: ['calendrier', 'simulateur'],
  senegal: ['calendrier', 'simulateur'],
  cameroun: ['calendrier', 'simulateur'],
  'cote-ivoire': ['calendrier', 'simulateur'],
  liban: ['calendrier', 'simulateur'],
  visa: ['calendrier'],
  medecine: ['calendrier'],
  demarches: ['calendrier'],
  logement: ['comparer', 'simulateur'],
  'vie-etudiante': ['comparer', 'simulateur'],
  banque: ['simulateur'],
  aides: ['simulateur'],
  emploi: ['simulateur'],
};

/**
 * Pages en cours de mesure (sprint 7 et groupe témoin, revue du 06/01/2027) : pas de nouvel encart
 * avant la mesure, pour ne pas fausser la comparaison. À retirer au déploiement qui suit le 06/01/2027.
 */
const MEASUREMENT_FREEZE = new Set([
  'budget-etudiant-senegalais-france-2026', 'calendrier-tcf-maroc-2026-dates-sessions', 'campusfrance-algerie-guide-entretien-2026',
  'campusfrance-maroc-guide-complet', 'campusfrance-senegal-guide-inscription-dakar', 'campusfrance-tunisie-guide-complet-2026',
  'contester-refus-visa-campus-france', 'cout-etudes-medecine-france-etudiant-etranger', 'delf-dalf-vs-tcf-etudiant-etranger-france',
  'ecole-privee-vs-universite-publique-etudiant-etranger', 'etudier-en-france-depuis-tunisie', 'etudier-medecine-france-depuis-maroc',
  'faculte-medecine-privee-france-prix', 'frais-scolarite-universite-france-etudiant-etranger-2026', 'lettre-motivation-campus-france-exemple-2026',
  'tcf-maroc-2026-guide-complet', 'tcf-senegal-dakar-guide-2026', 'tcf-tunisie-centres-dates-2026', 'visa-etudiant-france-maroc-2026',
  'visa-etudiant-france-senegal-2026',
]);

/** Outils à proposer pour un article : selon son cluster, hors outils déjà liés dans le texte. */
export function toolsForArticle(slug: string, cluster: string | undefined, mdxSource: string): ToolKey[] {
  if (MEASUREMENT_FREEZE.has(slug) || !cluster) return [];
  return (BY_CLUSTER[cluster] ?? []).filter(key => !mdxSource.includes(`](${TOOLS[key].href}`));
}

export default function ToolCTA({ tools, location = 'article' }: { tools: ToolKey[]; location?: 'article' | 'pays' }) {
  const [main, secondary] = tools;
  if (!main) return null;
  const tool = TOOLS[main];
  return (
    <aside
      aria-label="Outil gratuit Dalili"
      style={{ margin: '40px 0 8px', padding: '22px 24px', borderRadius: 14, border: '1px solid rgba(77,143,255,0.22)', background: 'rgba(1,77,248,0.06)' }}
    >
      <p style={{ margin: '0 0 6px', fontFamily: 'var(--font-montserrat)', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#4d8fff' }}>
        Outil gratuit
      </p>
      <p style={{ margin: '0 0 8px', fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '1rem', lineHeight: 1.4, color: '#fff' }}>
        {tool.title}
      </p>
      <p style={{ margin: '0 0 16px', fontFamily: 'var(--font-dm-sans)', fontSize: '0.92rem', lineHeight: 1.65, color: 'rgba(255,255,255,0.8)' }}>
        {tool.text}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 20px' }}>
        <Link
          href={tool.href}
          data-cta={main}
          data-cta-location={`${location}_tool`}
          style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 20px', borderRadius: 8, background: '#014DF8', fontFamily: 'var(--font-montserrat)', fontWeight: 700, fontSize: '0.8rem', color: '#fff', textDecoration: 'none' }}
        >
          {tool.label} →
        </Link>
        {secondary && (
          <Link
            href={TOOLS[secondary].href}
            data-cta={secondary}
            data-cta-location={`${location}_tool_secondary`}
            style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.88rem', color: '#4d8fff', textDecoration: 'underline', textUnderlineOffset: 3 }}
          >
            {TOOLS[secondary].label}
          </Link>
        )}
      </div>
    </aside>
  );
}
