import React from 'react';
import type { CalendrierEmailProps } from '@/emails/CalendrierEmail';
import { Cover, Doc, H2, Sheet, Step, Ticket, toBuffer } from '@/lib/pdf/kit';

export const generateCalendrierPDF = ({ paysLabel, rentreeLabel, etapes, deadline }: CalendrierEmailProps): Promise<Buffer> => toBuffer(
  <Doc title={`Calendrier Campus France, ${paysLabel}, ${rentreeLabel}`}>
    <Sheet foot="Vérifie toujours les dates sur le site Campus France de ton pays.">
      <Cover title="Ton calendrier, étape par étape." lead={`${etapes.length} étapes, de ton dossier à ton arrivée en France.`} />
      <Ticket from={['Départ', paysLabel]} to={['Rentrée', rentreeLabel]} answer={deadline ? [deadline.label, deadline.value] : ['Date limite', 'À venir']} />
      <H2>Tes étapes</H2>
      {etapes.map((step) => (
        <Step key={step.mois + step.action} when={step.mois} title={step.action} text={step.description} badge={step.urgence === 'rouge' ? 'À ne pas rater' : undefined} link={step.lien} />
      ))}
    </Sheet>
  </Doc>,
);
