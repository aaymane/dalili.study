import { email, esc, amounts, section } from './components/EmailBase';

/** Notification interne à l'équipe : un titre, des lignes, rien d'autre. */
export const renderAdminEmail = ({ title, rows, message, footer }: { title: string; rows: [string, string | null | undefined][]; message?: string; footer?: string }) => email({
  subject: esc(title),
  preview: rows.filter(([, value]) => value).slice(0, 2).map(([, value]) => esc(value!)).join(' · '),
  title: esc(title),
  lead: footer ? esc(footer) : 'Notification automatique du site.',
  body: section('Détails', amounts(rows.filter(([, value]) => value).map(([label, value]) => ({ label: esc(label), value: `<span style="white-space:normal;word-break:break-word">${esc(value!)}</span>` })))
    + (message ? `<p style="margin:20px 0 0;font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#071534;white-space:pre-wrap">${esc(message)}</p>` : ''), true),
  reason: 'Email interne envoyé à l’équipe par',
});
