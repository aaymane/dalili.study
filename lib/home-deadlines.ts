// Dates limites affichées par le billet de l'accueil (components/BoardingPass.tsx).
// Tout vient de lib/data/campus-france-calendar.json : aucune date n'est écrite ici.
import { CAMPAIGN_2027 } from '@/lib/data/campus-france-calendar';
import { PAYS_INFO } from '@/lib/calendrier-data';

export interface HomeDeadline {
  key: string;
  label: string;
  guideHref: string;
  /** Licence 1 (DAP), date ISO ; absente si le bureau du pays ne l'a pas publiée. */
  licence1?: string;
  /** Autres niveaux connectés à Études en France, date ISO. */
  others?: string;
  /** Ouverture des dossiers sur Études en France, date ISO. */
  opening: string;
  /** Le bureau affiche encore deux dates différentes. */
  toConfirm: boolean;
  sources: { url: string; label: string }[];
}

const typo = (text: string) => text.replace(/'/g, '’');

export function getHomeDeadlines(): HomeDeadline[] {
  return CAMPAIGN_2027.countries.flatMap((country) => {
    const info = PAYS_INFO[country.key];
    if (!info) return [];
    const sources = [country.sources[0], country.sources[country.otherSourceIndex ?? 0]];
    return [{
      key: country.key,
      label: typo(info.label),
      guideHref: new URL(info.paysLink).pathname,
      licence1: country.published ? country.dapDeadline : undefined,
      opening: CAMPAIGN_2027.opening,
      others: country.published ? country.otherDeadline : undefined,
      toConfirm: /à confirmer/.test(`${country.dapNote ?? ''} ${country.otherNote ?? ''}`),
      sources: sources.filter((source, i) => source && sources.indexOf(source) === i).map(({ url, label }) => ({ url, label })),
    }];
  });
}
