import React from 'react';
import { budgetRows, type BudgetResultEmailProps } from '@/emails/BudgetResultEmail';
import { Cover, Doc, H2, Links, P, Row, Sheet, Ticket, eur, toBuffer } from '@/lib/pdf/kit';
import { CVEC_ANNUAL } from '@/lib/tools/budget';

const SITE = 'https://dalili.study';

export const generateSimulateurPDF = (p: BudgetResultEmailProps): Promise<Buffer> => toBuffer(
  <Doc title={`Budget étudiant à ${p.villeName}, Dalili`}>
    <Sheet foot="Loyer Crous, courses et hygiène : Campus France, mars 2026.">
      <Cover title={`Ton budget à ${p.villeName}.`} lead={`${p.niveauName}, ${p.logementName.toLowerCase().replace('crous', 'CROUS')}.`} />
      <Ticket from={['Départ', p.paysName]} to={['Arrivée', p.villeName]} answer={['Par mois, sans aide', eur(p.totalDepenses)]} />
      <H2>Chaque mois</H2>
      {budgetRows(p).map((row) => <Row key={row.label} label={row.label} values={[eur(row.amount)]} />)}
      <Row label="Total, sans aide" values={[eur(p.totalDepenses)]} total />
      {p.cafEstimee > 0 && <Row label="Aide au logement de la CAF (estimation, à vérifier sur caf.fr)" values={[`−${eur(p.cafEstimee)}`]} />}
      {p.cafEstimee > 0 && <Row label="Reste à financer" values={[eur(p.resteAFinancer)]} total />}
      {p.cafEstimee === 0 && <P soft>D’après tes réponses, tu n’as pas droit à l’aide au logement de la CAF.</P>}
      <H2>Une seule fois, à la rentrée</H2>
      <Row label={`Frais d’inscription, ${p.niveauName}`} values={[eur(p.tuitionAnnual)]} />
      <Row label="CVEC" values={[eur(CVEC_ANNUAL)]} />
      <Row label="Total" values={[eur(p.tuitionAnnual + CVEC_ANNUAL)]} total />
      <P soft>La CVEC se paie sur cvec.etudiant.gouv.fr avant ton inscription, avec une exonération possible si tu es boursier.</P>
      <H2>Pour aller plus loin</H2>
      <Links items={[
        { href: `${SITE}/blog/budget-mensuel-etudiant-etranger-france-2026`, label: 'Ton budget mensuel en France' },
        { href: `${SITE}/blog/logement-crous-etudiant-etranger-demande`, label: 'Demander un logement CROUS' },
        { href: `${SITE}/blog/caf-etudiant-etranger-delais-documents-erreurs`, label: 'CAF : délais, documents, erreurs' },
        { href: `${SITE}/blog/trouver-logement-france-depuis-etranger`, label: 'Trouver un logement avant d’arriver' },
        { href: `${SITE}/checklist`, label: 'Ta checklist d’arrivée' },
      ]} />
    </Sheet>
  </Doc>,
);
