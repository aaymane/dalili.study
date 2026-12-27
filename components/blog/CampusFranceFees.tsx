// Frais de dossier Campus France et moyens de paiement par pays, depuis la source unique
// lib/data/campus-france-calendar.ts. Composant serveur, utilisable dans les articles MDX.
// Sur téléphone, chaque pays devient un bloc lisible sans défilement latéral (app/globals.css, .cf-fees) ;
// les rôles ARIA gardent la structure de tableau, que `display: block` retirerait aux lecteurs d'écran.

import DeadlineStatus from '@/components/blog/DeadlineStatus';
import { CAMPAIGN_2027, formatDateFr } from '@/lib/data/campus-france-calendar';

export default function CampusFranceFees() {
  const countries = CAMPAIGN_2027.countries.flatMap(c => (c.payment ? [{ key: c.key, label: c.label, p: c.payment }] : []));
  return (
    <>
      <table className="cf-fees" role="table">
        <caption>Frais de dossier Campus France, {CAMPAIGN_2027.rentreeLabel}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Pays et montant</th>
            <th role="columnheader" scope="col">Comment payer</th>
            <th role="columnheader" scope="col">Quand payer</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {countries.map(({ key, label, p }) => (
            <tr key={key} role="row">
              <th role="rowheader" scope="row">
                <span className="cf-fees__country">{label}</span>
                <span className="cf-fees__amount">{p.amount}</span>
                {p.detail && <span className="cf-fees__note">{p.detail}</span>}
              </th>
              <td role="cell">
                <span className="cf-fees__label" aria-hidden="true">Comment</span>
                {p.how}
                <span className="cf-fees__note">
                  {p.refund && <>{p.refund} · </>}
                  <a href={p.source.url} target="_blank" rel="noopener" aria-label={`Source officielle, ${label} : ${p.source.label}`}>{p.source.label}</a>
                </span>
              </td>
              <td role="cell">
                <span className="cf-fees__label" aria-hidden="true">Quand</span>
                {p.when}
                {p.payBy && (
                  <span className="cf-fees__due">
                    <strong>{formatDateFr(p.payBy)}</strong>
                    <DeadlineStatus date={p.payBy} />
                    {p.payByNote && <span className="cf-fees__note">{p.payByNote}</span>}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="cf-fees__checked">Montants et moyens de paiement relevés sur les sites officiels le {formatDateFr(CAMPAIGN_2027.paymentsVerifiedAt)}.</p>
    </>
  );
}
