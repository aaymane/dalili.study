import React from 'react';
import { Cover, Doc, H2, P, Sheet, Step, Tip } from '@/lib/pdf/kit';
import { CHECKLIST_PHASES, CHECKLIST_VERIFIED_AT } from '@/lib/data/arrival-checklist';
import { formatDateFr } from '@/lib/data/format-date';

/** La checklist d'arrivée, une page par période. Même source que la page /checklist. */
export function ChecklistPDF() {
  const last = CHECKLIST_PHASES.length - 1;
  return (
    <Doc title="Checklist d’arrivée en France, Dalili">
      {CHECKLIST_PHASES.map((phase, index) => (
        <Sheet key={phase.title} foot={`Partage ce PDF librement. Vérifié le ${formatDateFr(CHECKLIST_VERIFIED_AT)}.`}>
          <Cover title={phase.title} lead={phase.subtitle} />
          <Tip lead={phase.tip.lead} text={phase.tip.text} />
          {phase.sections.map((section) => (
            <React.Fragment key={section.label}>
              <H2>{section.label}</H2>
              {section.items.map((item) => <Step key={item.text} check title={item.text} text={item.note} badge={item.urgent ? 'Urgent' : undefined} />)}
            </React.Fragment>
          ))}
          {index === last && <P soft>Une question ? L’assistant Dalili répond gratuitement et cite ses sources : dalili.study/assistant</P>}
        </Sheet>
      ))}
    </Doc>
  );
}
