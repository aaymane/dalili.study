/**
 * La base de tous les emails : l'en-tête de nuit, le billet, puis le contenu sur fond blanc.
 * Tableaux et styles en ligne pour Outlook et Gmail ; tout reste lisible sans les images.
 */
export const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const SITE = 'https://dalili.study';
export const BLUE = '#014DF8';
export const IMAGES = `${SITE}/images/email`;
const NIGHT = '#071534';
const SUN = '#ffc44d';
const SOFT = '#4a5878';
const LINE = '#dfe6f5';

/** Texte affiché tel quel : jamais de balise venue d'un formulaire. */
export const esc = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!).replace(/'/g, '’');
export const euros = (amount: number) => `${amount.toLocaleString('fr-FR').replace(/\s/g, '&nbsp;')}&nbsp;€`;

const table = (inner: string, style = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${style}">${inner}</table>`;

export const paragraph = (html: string, style = '') => `<p style="margin:0 0 14px;font-family:${FONT};font-size:16px;line-height:1.55;color:${NIGHT};${style}">${html}</p>`;
export const note = (html: string) => `<p style="margin:14px 0 0;font-family:${FONT};font-size:15px;line-height:1.55;color:${SOFT}">${html}</p>`;
export const link = (href: string, label: string) => `<a href="${href}" style="color:${BLUE};font-weight:600">${label}</a>`;

/** Un titre et son contenu. `cut` : la ligne à découper du billet au-dessus. */
export const section = (title: string, html: string, cut = false) => `
    <tr><td class="side" style="${cut ? 'border-top:2px dashed #cdd8ee;' : ''}padding:${cut ? 30 : 6}px 40px 30px">
      <h2 style="margin:0 0 14px;font-family:${FONT};font-size:24px;line-height:1.15;font-weight:700;letter-spacing:-0.03em;color:${NIGHT}">${title}</h2>
      ${html}
    </td></tr>`;

const stop = (label: string, value: string, align: 'left' | 'right') => `
        <td width="46%" align="${align}" valign="top" style="font-family:${FONT}">
          <span style="display:block;font-size:14px;line-height:1.3;color:${SOFT}">${label}</span>
          <span style="display:block;font-size:20px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:${NIGHT}">${value}</span>
        </td>`;

/** Le billet : départ, arrivée, et en jaune la réponse que l'étudiant attend. */
export const ticket = (from: [string, string], to: [string, string], answer: { label: string; value: string; big?: boolean }) => `
    <tr><td class="side" style="padding:30px 40px 26px">
      ${table(`<tr>${stop(from[0], from[1], 'left')}
        <td align="center" style="font-family:${FONT};font-size:20px;color:${BLUE}">&#9992;&#xFE0E;</td>${stop(to[0], to[1], 'right')}</tr>`)}
      ${table(`<tr><td bgcolor="${SUN}" style="background:${SUN};border-radius:12px;padding:${answer.big ? 16 : 13}px 18px;font-family:${FONT};font-size:16px;line-height:1.35;color:${NIGHT}">${answer.big
        ? `<span style="display:block;font-size:15px;font-weight:600">${answer.label}</span><span style="display:block;font-size:32px;line-height:1.15;font-weight:700;letter-spacing:-0.035em">${answer.value}</span>`
        : `<strong>${answer.label}&nbsp;:</strong> ${answer.value}`}</td></tr>`, 'border-collapse:separate;margin-top:18px')}
    </td></tr>`;

/** Lignes « libellé, valeur ». `strong` : le total. */
export const amounts = (rows: { label: string; value: string; strong?: boolean }[]) => table(rows.map((row) => `
        <tr>
          <td style="border-top:${row.strong ? `2px solid ${NIGHT}` : `1px solid ${LINE}`};padding:12px 12px 12px 0;font-family:${FONT};font-size:16px;line-height:1.4;font-weight:${row.strong ? 700 : 400};color:${NIGHT}">${row.label}</td>
          <td align="right" style="border-top:${row.strong ? `2px solid ${NIGHT}` : `1px solid ${LINE}`};padding:12px 0;font-family:${FONT};font-size:${row.strong ? 18 : 16}px;line-height:1.4;font-weight:700;white-space:nowrap;color:${NIGHT}">${row.value}</td>
        </tr>`).join(''));

/** Liens en liste, toute la ligne est cliquable. */
export const linkRows = (rows: { href: string; title: string; text?: string }[]) => table(rows.map((row) => `
        <tr><td style="border-top:1px solid ${LINE}">
          <a href="${row.href}" style="display:block;padding:15px 0;text-decoration:none">
            ${table(`<tr>
              <td style="font-family:${FONT}">
                <span style="display:block;font-size:17px;line-height:1.3;font-weight:700;color:${NIGHT}">${row.title}</span>
                ${row.text ? `<span style="display:block;padding-top:3px;font-size:15px;line-height:1.45;color:${SOFT}">${row.text}</span>` : ''}
              </td>
              <td width="28" align="right" style="font-family:${FONT};font-size:22px;color:${BLUE}">&rsaquo;</td>
            </tr>`)}
          </a>
        </td></tr>`).join(''));

/** Étapes datées ; `now` signale en jaune celles à ne pas rater. */
export const steps = (rows: { when: string; title: string; text?: string; now?: boolean }[]) => table(rows.map((row) => `
        <tr><td style="border-top:1px solid ${LINE};padding:14px 0;font-family:${FONT}">
          <span style="font-size:14px;line-height:1.5;font-weight:600;color:${BLUE}">${row.when}</span>${row.now ? ` &nbsp;<span style="background:${SUN};border-radius:6px;padding:2px 8px;font-size:13px;font-weight:700;color:${NIGHT}">À ne pas rater</span>` : ''}
          <span style="display:block;padding-top:3px;font-size:17px;line-height:1.35;font-weight:700;color:${NIGHT}">${row.title}</span>
          ${row.text ? `<span style="display:block;padding-top:4px;font-size:15px;line-height:1.5;color:${SOFT}">${row.text}</span>` : ''}
        </td></tr>`).join(''));

export const button = (href: string, label: string) => `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px"><tr>
        <td bgcolor="${BLUE}" style="background:${BLUE};border-radius:12px"><a href="${href}" style="display:inline-block;padding:15px 26px;font-family:${FONT};font-size:17px;font-weight:700;color:#ffffff;text-decoration:none">${label}</a></td>
      </tr></table>`;

export const question = `<p style="margin:26px 0 0;font-family:${FONT};font-size:16px;line-height:1.5;color:${NIGHT}">Une question&nbsp;? Réponds à cet email.</p>`;

interface EmailProps {
  subject: string;
  /** Ligne affichée après l'objet dans la boîte de réception. */
  preview: string;
  title: string;
  lead: string;
  image?: { file: string; alt: string };
  body: string;
  /** Pourquoi cet email est arrivé. */
  reason: string;
}

export function email({ subject, preview, title, lead, image, body, reason }: EmailProps): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${subject}</title>
  <style>
    @media (max-width: 480px) { .side { padding-left: 22px !important; padding-right: 22px !important; } .title { font-size: 31px !important; } .outer { padding: 0 !important; } .sheet { border-radius: 0 !important; } }
  </style>
</head>
<body style="margin:0;padding:0;background:#e9effb">
<div style="display:none;max-height:0;overflow:hidden;color:#e9effb">${preview}${'&zwnj;&nbsp;'.repeat(50)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#e9effb"><tr><td class="outer" align="center" style="padding:28px 12px">
  <table role="presentation" class="sheet" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:600px;border-radius:20px;overflow:hidden">

    <tr><td class="side" bgcolor="${NIGHT}" style="background:${NIGHT};padding:28px 40px ${image ? 0 : 12}px">
      <a href="${SITE}" style="text-decoration:none">
        <img src="${IMAGES}/logo.png" width="28" height="28" alt="" style="display:inline-block;vertical-align:middle;border:0">
        <span style="padding-left:8px;vertical-align:middle;font-family:${FONT};font-size:16px;font-weight:700;letter-spacing:0.12em;color:#ffffff">DALILI</span>
      </a>
      <h1 class="title" style="margin:34px 0 12px;font-family:${FONT};font-size:40px;line-height:1.06;font-weight:700;letter-spacing:-0.035em;color:#ffffff">${title}</h1>
      <p style="margin:0 0 26px;font-family:${FONT};font-size:17px;line-height:1.5;color:#dbe4fa">${lead}</p>
    </td></tr>
${image ? `
    <tr><td bgcolor="${NIGHT}" style="background:${NIGHT};font-size:0;line-height:0">
      <img src="${IMAGES}/${image.file}" width="600" alt="${image.alt}" style="display:block;width:100%;height:auto;border:0;font-family:${FONT};font-size:15px;line-height:1.5;color:#dbe4fa">
    </td></tr>` : ''}
${body}
    <tr><td class="side" bgcolor="#f4f7fd" style="background:#f4f7fd;padding:22px 40px;font-family:${FONT};font-size:14px;line-height:1.55;color:${SOFT}">
      ${reason} <a href="${SITE}" style="color:${BLUE}">dalili.study</a>.<br>
      <a href="mailto:bonjour@dalili.study?subject=stop" style="color:${BLUE}">Ne plus recevoir d’emails</a> &nbsp;·&nbsp; <a href="${SITE}/confidentialite" style="color:${BLUE}">Confidentialité</a>
    </td></tr>

  </table>
</td></tr></table>
</body>
</html>`;
}
