import { officialMonth, rangeLabel } from '@/lib/data/cost-of-living';
import React from 'react';
import { View } from '@react-pdf/renderer';
import { villesTitle } from '@/emails/ComparateurEmail';
import type { City } from '@/lib/cities';
import type { CityScores } from '@/lib/comparer-scores';
import { Cover, Doc, H2, Links, P, Row, Sheet, Table, Ticket, toBuffer } from '@/lib/pdf/kit';

export interface ComparateurPDFData { city: City; scores: CityScores; recoBest: boolean }

const BUDGET: { label: string; key: 'costCrous' | 'costStudio' | 'costColoc' | 'costTransport' }[] = [
  { label: 'Chambre CROUS', key: 'costCrous' },
  { label: 'Appartement, seul', key: 'costStudio' },
  { label: 'Appartement, à deux', key: 'costColoc' },
  { label: 'Transport', key: 'costTransport' },
];
const SCORES: { label: string; key: keyof CityScores }[] = [
  { label: 'Budget', key: 'budget' },
  { label: 'Emploi et stage', key: 'emploi' },
  { label: 'Communauté', key: 'communaute' },
  { label: 'Météo et cadre de vie', key: 'meteo' },
  { label: 'Transport', key: 'transport' },
];

export function generateComparateurPDF(villes: ComparateurPDFData[], recommandation: string): Promise<Buffer> {
  const names = villes.map((v) => v.city.name);
  const best = (villes.find((v) => v.recoBest) ?? villes[0]).city.name;
  return toBuffer(
    <Doc title={`Comparatif ${names.join(', ')}, Dalili`}>
      <Sheet foot="Montants : Campus France, mars 2026, et loyers ANIL 2025. Notes données par Dalili.">
        <Cover title={villesTitle(names)} lead="L’essentiel pour choisir ta ville d’études." />
        <Ticket from={['Départ', 'Chez toi']} to={['Arrivée', best]} answer={['Notre choix', best]} />
        <H2>Pourquoi</H2>
        <P>{recommandation}</P>
        <Table>
        <H2>Budget et logement</H2>
        <Row head label="Par mois" values={names} />
        {BUDGET.map((row) => <Row key={row.key} label={row.label} values={villes.map((v) => v.city[row.key].replace('/mois', ''))} />)}
        <Row label="Un mois, chambre Crous" values={villes.map((v) => rangeLabel(officialMonth(v.city.name, 'crous').total))} />
        <Row label="Un mois, seul en appartement" values={villes.map((v) => rangeLabel(officialMonth(v.city.name, 'seul').total))} />
        </Table>
        <Table>
        <H2>Nos notes sur 5</H2>
        <Row head label="" values={names} />
        {SCORES.map((row) => <Row key={row.key} label={row.label} values={villes.map((v) => String(v.scores[row.key]).replace('.', ','))} />)}
        </Table>
        {villes.map(({ city }) => (
          <View key={city.slug} wrap={false}>
            <H2>{city.name}</H2>
            <P>{city.avis}</P>
            {city.pros.map((item) => <P key={item}>{`+  ${item}`}</P>)}
            {city.cons.map((item) => <P key={item} soft>{`−  ${item}`}</P>)}
            <Links items={[{ href: `https://dalili.study/villes/${city.slug}`, label: `Le guide de ${city.name}` }]} />
          </View>
        ))}
        <H2>Pour aller plus loin</H2>
        <Links items={[
          { href: 'https://dalili.study/blog/budget-mensuel-etudiant-etranger-france-2026', label: 'Ton budget mensuel en France' },
          { href: 'https://dalili.study/blog/logement-crous-etudiant-etranger-demande', label: 'Demander un logement CROUS' },
          { href: 'https://dalili.study/blog/trouver-logement-france-depuis-etranger', label: 'Trouver un logement avant d’arriver' },
        ]} />
      </Sheet>
    </Doc>,
  );
}
