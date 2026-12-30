import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { recordWaitlistSignup } from '@/lib/waitlist';
import { logError } from '@/lib/log';
import { TEAM_INBOX } from '@/lib/email-addresses';
import { genererCalendrier, PAYS_INFO, RENTREES } from '@/lib/calendrier-data';
import { generateCalendrierPDF } from '@/lib/calendrier-pdf';
import { renderAdminEmail } from '@/emails/AdminEmail';
import { calendrierSubject, calendrierText, renderCalendrierEmail } from '@/emails/CalendrierEmail';
import { getHomeDeadlines } from '@/lib/home-deadlines';
import { formatDateFr } from '@/lib/data/format-date';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FROM     = 'Dalili <bonjour@dalili.study>';
const ADMIN    = TEAM_INBOX;

/** La prochaine date limite officielle du pays, pour la rentrée 2027 (la seule publiée). */
function nextDeadline(pays: string, rentree: string) {
  const country = rentree === 'septembre-2027' ? getHomeDeadlines().find(c => c.key === pays) : undefined;
  if (!country) return undefined;
  const today = new Date().toISOString().slice(0, 10);
  const [next] = [{ name: 'Licence 1', date: country.licence1 }, { name: 'Master et autres niveaux', date: country.others }]
    .filter((level): level is { name: string; date: string } => level.date !== undefined && level.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!next) return undefined;
  return { label: country.licence1 === country.others ? 'Date limite de ton dossier' : `Date limite, ${next.name}`, value: formatDateFr(next.date) };
}

export async function POST(request: NextRequest) {
  try {
    const body    = await request.json();

    const email   = String(body.email   ?? '').trim().toLowerCase();
    const pays    = String(body.pays    ?? '').trim();
    const rentree = String(body.rentree ?? '').trim();

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false, error: 'Email invalide.' }, { status: 400 });
    }

    const paysInfo    = PAYS_INFO[pays]    ?? PAYS_INFO.autre;
    const rentreeInfo = RENTREES[rentree];
    if (!rentreeInfo) {
      return NextResponse.json({ ok: false, error: 'Rentrée invalide.' }, { status: 400 });
    }

    const etapes = genererCalendrier(pays, rentree);
    const result = { paysLabel: paysInfo.label, rentreeLabel: rentreeInfo.label, etapes, deadline: nextDeadline(pays, rentree) };

    // ── Liste d'attente : seulement sur consentement explicite (case à cocher, CRO-003) ──
    // Sans consentement, l'email sert uniquement à envoyer le PDF : il n'est pas enregistré.
    const joinWaitlist = body.waitlist === true;
    const waitlist = joinWaitlist
      ? await recordWaitlistSignup(email, { source: 'calendrier', page: body.page, landing: body.landing, toolData: { pays: paysInfo.label, rentree: rentreeInfo.label } })
      : 'not_requested';

    // ── Send emails ───────────────────────────────────────────────────
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      logError('calendrier', 'RESEND_API_KEY missing');
      return NextResponse.json({ ok: false, error: 'RESEND_API_KEY non configurée.' }, { status: 500 });
    }

    const resend    = new Resend(apiKey);
    const timestamp = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });

    // ── ÉTAPE 1 : Génération PDF ─────────────────────────────────────────
    let pdfBuffer: Buffer;
    try {
      pdfBuffer = await generateCalendrierPDF(result);
    } catch (pdfErr: unknown) {
      const msg = pdfErr instanceof Error ? pdfErr.message : JSON.stringify(pdfErr);
      logError('calendrier pdf failed', msg);
      return NextResponse.json({ ok: false, error: 'Le PDF n’a pas pu être généré. Réessaie dans un instant.' }, { status: 500 });
    }

    // ── ÉTAPE 2 : Envoi emails via Resend ────────────────────────────────
    try {

      const [adminResult, userResult] = await Promise.all([

        // ── Admin notification ─────────────────────────────────────────
        resend.emails.send({
          from:    FROM,
          to:      ADMIN,
          subject: `[Calendrier] ${joinWaitlist ? email : 'PDF seul'} · ${paysInfo.label} → ${rentreeInfo.label}`,
          html: renderAdminEmail({
            title: 'Calendrier demandé',
            rows: [
              ['Email', joinWaitlist ? `${email} (liste d’attente)` : 'non conservé (PDF seul)'],
              ['Pays', paysInfo.label], ['Rentrée', rentreeInfo.label], ['Date', timestamp],
            ],
          }),
        }),

        // ── User email with PDF attachment ─────────────────────────────
        resend.emails.send({
          from:    FROM,
          to:      email,
          subject: calendrierSubject(result),
          headers: {
            'X-Entity-Ref-ID':  `dalili-calendrier-${Date.now()}`,
            'List-Unsubscribe': '<mailto:unsubscribe@dalili.study?subject=unsubscribe>',
          },
          text:    calendrierText(result),
          html:    renderCalendrierEmail(result),
          attachments: [
            {
              filename:    `calendrier-campus-france-${pays}-${rentree}.pdf`,
              content:     pdfBuffer.toString('base64'),
              contentType: 'application/pdf',
            },
          ],
        }),

      ]);
      for (const [recipient, result] of [['admin', adminResult], ['user', userResult]] as const) {
        if (result.error) logError('calendrier email failed', result.error, { recipient });
      }

    } catch (resendErr: unknown) {
      const msg = resendErr instanceof Error ? resendErr.message : JSON.stringify(resendErr);
      logError('calendrier email failed', msg);
      return NextResponse.json({ ok: false, error: 'L’email n’a pas pu être envoyé. Réessaie dans un instant.' }, { status: 500 });
    }

    // `waitlist` : 'new' | 'existing' | 'failed' | 'not_requested' — seul 'new' émet waitlist_signup.
    return NextResponse.json({ ok: true, success: true, waitlist });
  } catch (err) {
    logError('calendrier', err);
    return NextResponse.json({ ok: false, error: 'Erreur serveur.' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
