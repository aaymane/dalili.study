import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { recordWaitlistSignup, toWaitlistSource } from "@/lib/waitlist";
import { logError } from "@/lib/log";
import { TEAM_INBOX } from "@/lib/email-addresses";
import { renderAdminEmail } from '@/emails/AdminEmail';
import { renderWaitlistEmail, waitlistText, WAITLIST_SUBJECT } from "@/emails/WaitlistEmail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FROM     = "Dalili <bonjour@dalili.study>";
const ADMIN    = TEAM_INBOX;

export async function POST(request: NextRequest) {
  try {
    const body   = await request.json();
    const email  = String(body.email  ?? "").trim().toLowerCase();
    const source = toWaitlistSource(body.source);

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false, error: "Email invalide." }, { status: 400 });
    }

    // ── Save to Supabase ─────────────────────────────────────────────────────
    // Origine conservée pour un inscrit existant (DATA-003)
    const waitlist = await recordWaitlistSignup(email, { source, page: body.page, landing: body.landing });
    if (waitlist === 'failed') {
      return NextResponse.json({ ok: false, error: "Inscription impossible pour le moment. Réessaie dans un instant." }, { status: 503 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      logError("subscribe", "RESEND_API_KEY missing");
      return NextResponse.json({ ok: false, error: "Erreur serveur." }, { status: 500 });
    }

    const resend    = new Resend(apiKey);
    const timestamp = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" });

    try {
      const [adminResult, userResult] = await Promise.all([

        // ── Admin notification ────────────────────────────────────────────────
        resend.emails.send({
          from:    FROM,
          to:      ADMIN,
          subject: `Nouveau inscrit Dalili — ${email}`,
          html: renderAdminEmail({ title: 'Nouvelle inscription', rows: [['Email', email], ['Date', `${timestamp} (Paris)`], ['Source', source]] }),
        }),

        // ── Email de bienvenue ───────────────────────────────────────────────
        resend.emails.send({
          from:    FROM,
          to:      email,
          subject: WAITLIST_SUBJECT,
          headers: {
            'X-Entity-Ref-ID':  `dalili-waitlist-${Date.now()}`,
            'List-Unsubscribe': `<mailto:unsubscribe@dalili.study?subject=unsubscribe>`,
          },
          text:    waitlistText(),
          html:    renderWaitlistEmail(),
        }),

      ]);
      for (const [recipient, result] of [['admin', adminResult], ['user', userResult]] as const) {
        if (result.error) logError('subscribe email failed', result.error, { recipient });
      }

    } catch (resendErr) {
      logError("subscribe email failed", resendErr);
      return NextResponse.json({ ok: false, error: "Erreur envoi email." }, { status: 500 });
    }

    // `waitlist` : 'new' (conversion) ou 'existing' (déjà inscrit) — seul 'new' émet waitlist_signup côté client.
    return NextResponse.json({ ok: true, waitlist });
  } catch (err) {
    logError("subscribe", err);
    return NextResponse.json({ ok: false, error: "Erreur serveur." }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
