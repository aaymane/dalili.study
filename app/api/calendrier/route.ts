import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { recordWaitlistSignup } from '@/lib/waitlist';
import { logError } from '@/lib/log';
import { TEAM_INBOX } from '@/lib/email-addresses';
import { genererCalendrier, PAYS_INFO, RENTREES } from '@/lib/calendrier-data';
import { generateCalendrierPDF } from '@/lib/calendrier-pdf';
import { renderCalendrierEmail } from '@/emails/CalendrierEmail';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FROM     = 'Dalili <bonjour@dalili.study>';
const ADMIN    = TEAM_INBOX;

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
      pdfBuffer = await generateCalendrierPDF(
        paysInfo.label,
        paysInfo.emoji,
        rentreeInfo.label,
        etapes,
      );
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
          html: `
            <div style="font-family:sans-serif;max-width:480px;background:#010510;color:#fff;border-radius:12px;border:1px solid rgba(1,77,248,0.3);overflow:hidden">
              <div style="background:linear-gradient(135deg,#014df8,#0a1628);padding:20px 24px">
                <span style="font-size:16px;font-weight:900;letter-spacing:0.18em;color:#fff">DALILI</span>
                <p style="margin:4px 0 0;font-size:11px;color:rgba(255,255,255,0.55)">Calendrier généré</p>
              </div>
              <div style="padding:24px">
                <table style="width:100%;border-collapse:collapse">
                  <tr><td style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.4);font-size:12px;width:100px">Email</td><td style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#4d8fff;font-size:13px;font-weight:600">${joinWaitlist ? `${email} (liste d’attente)` : 'non conservé (PDF seul)'}</td></tr>
                  <tr><td style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.4);font-size:12px">Pays</td><td style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.8);font-size:13px">${paysInfo.emoji} ${paysInfo.label}</td></tr>
                  <tr><td style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.4);font-size:12px">Rentrée</td><td style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.8);font-size:13px">${rentreeInfo.label}</td></tr>
                  <tr><td style="padding:8px 0;color:rgba(255,255,255,0.4);font-size:12px">Date</td><td style="padding:8px 0;color:rgba(255,255,255,0.6);font-size:12px">${timestamp}</td></tr>
                </table>
              </div>
            </div>
          `,
        }),

        // ── User email with PDF attachment ─────────────────────────────
        resend.emails.send({
          from:    FROM,
          to:      email,
          subject: `Calendrier Campus France ${paysInfo.label} — ${rentreeInfo.label}`,
          headers: {
            'X-Entity-Ref-ID':  `dalili-calendrier-${Date.now()}`,
            'List-Unsubscribe': '<mailto:unsubscribe@dalili.study?subject=unsubscribe>',
          },
          text: `Dalili — Calendrier Campus France\n\n${paysInfo.label} - ${rentreeInfo.label}\n\nTon planning personnalise en ${etapes.length} etapes est joint en PDF a cet email.\n\nRetrouve ton calendrier en ligne : dalili.study/calendrier\n\n— L'equipe Dalili`,
          html:    renderCalendrierEmail({
            paysLabel:    paysInfo.label,
            paysEmoji:    paysInfo.emoji,
            rentreeLabel: rentreeInfo.label,
            etapes,
          }),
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
