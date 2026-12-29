'use client';

import { useEffect, useState } from 'react';
import { PICK_KIND_EVENT } from '@/components/PartnerForm';
import { PARTNER_KIND_INFO, type PartnerKind } from '@/lib/partner-leads';

type Stop = Exclude<PartnerKind, 'autre'>;
/** L'ordre du trajet : du projet d'études aux premiers mois en France. */
const STOPS: Stop[] = ['ecole', 'logement', 'assurance', 'mobilite', 'banque', 'association'];

/** La ligne de l'étudiant, du départ aux premiers mois. Choisir un arrêt ouvre le formulaire, déjà rempli avec ce métier. */
export default function PartnerKinds() {
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const sync = (event: Event) => setPicked((event as CustomEvent<string>).detail);
    window.addEventListener(PICK_KIND_EVENT, sync);
    return () => window.removeEventListener(PICK_KIND_EVENT, sync);
  }, []);

  const pick = (kind: Stop) => {
    window.dispatchEvent(new CustomEvent(PICK_KIND_EVENT, { detail: kind }));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('demande')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => document.getElementById('pt-organization')?.focus({ preventScroll: true }), calm ? 0 : 700);
  };

  return (
    <ol className="stops">
      {STOPS.map((kind) => {
        const { title, offer, moment } = PARTNER_KIND_INFO[kind];
        return (
          <li key={kind} data-on={picked === kind || undefined}>
            <button type="button" onClick={() => pick(kind)}>
              <span className="stops-when">{moment}</span>
              <span className="stops-name">{title}</span>
              <span className="stops-text">{offer}</span>
              <span className="stops-go">{picked === kind ? 'Votre arrêt' : 'C’est nous'}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
