import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { recordWaitlistSignup } from '@/lib/waitlist';
import { logError } from '@/lib/log';
import { TEAM_INBOX } from '@/lib/email-addresses';
import { renderAdminEmail } from '@/emails/AdminEmail';
import { budgetSubject, budgetText, renderBudgetResultEmail } from '@/emails/BudgetResultEmail';
import { generateSimulateurPDF } from '@/lib/simulateur-pdf';
import { CITIES } from '@/lib/tools/budget';
import { PAYS_INFO } from '@/lib/calendrier-data';
import { cityPhoto } from '@/lib/official-rent';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FROM     = "Dalili <bonjour@dalili.study>";
const ADMIN    = TEAM_INBOX;

const LOGEMENT_LABELS: Record<string, string> = {
  crous:    'Résidence CROUS',
  coloc:    'Colocation',
  studio:   'Studio privé',
  habitant: "Chez l'habitant",
};

const NIVEAU_LABELS: Record<string, string> = {
  licence:  'Licence (L1-L3)',
  master:   'Master (M1-M2)',
  doctorat: 'Doctorat',
};

/** Montant reçu du simulateur : un nombre positif, jamais du texte. */
const amount = (value: unknown) => Math.max(0, Math.round(Number(value) || 0));

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const email          = String(body.email          ?? '').trim().toLowerCase();
    const ville          = String(body.ville          ?? '').trim();
    const logement       = String(body.logement       ?? '').trim();
    const niveau         = String(body.niveau         ?? '').trim();
    const paiement_frais = String(body.paiement_frais ?? 'unique').trim() as 'unique' | 'mensuel';
    const pays           = String(body.pays           ?? '').trim();
    const bourse         = String(body.bourse         ?? '').trim();
    const housing        = amount(body.housing);
    const food           = amount(body.food);
    const transport      = amount(body.transport);
    const tuitionMonthly = amount(body.tuitionMonthly);
    const tuitionAnnual  = amount(body.tuitionAnnual);
    const total          = amount(body.total);
    const cafMid         = amount(body.cafMid);
    const reste          = amount(body.reste);

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false, error: 'Email invalide.' }, { status: 400 });
    }

    // Libellés choisis ici : aucun texte libre du formulaire n'arrive dans l'email.
    const villeName    = CITIES.find(c => c.slug === ville)?.name;
    const logementName = LOGEMENT_LABELS[logement];
    const niveauName   = NIVEAU_LABELS[niveau];
    if (!villeName || !logementName || !niveauName) {
      return NextResponse.json({ ok: false, error: 'Résultat incomplet.' }, { status: 400 });
    }
    const paysName     = (PAYS_INFO[pays] ?? PAYS_INFO.autre).label;
    const result = {
      villeName, logementName, niveauName, paysName, paySlug: pays,
      photo: `${cityPhoto(villeName)}.jpg`,
      paiement_frais: paiement_frais === 'mensuel' ? 'mensuel' as const : 'unique' as const,
      housing, food, transport, tuitionMonthly, tuitionAnnual,
      totalDepenses: total, cafEstimee: cafMid, resteAFinancer: reste,
    };

    // ── Save to Supabase ──────────────────────────────────────────────────
    const simulateur_data = {
      ville: villeName, logement: logementName,
      niveau: niveauName, pays: paysName, bourse,
      budget_estime: total, caf_estimee: cafMid, reste,
    };

    // ── Liste d'attente : seulement sur consentement explicite (case à cocher, CRO-004) ──
    // Sans consentement, l'email sert uniquement à envoyer le PDF : il n'est pas enregistré.
    const joinWaitlist = body.waitlist === true;
    const waitlist = joinWaitlist
      ? await recordWaitlistSignup(email, { source: 'simulateur', page: body.page, landing: body.landing, toolData: simulateur_data })
      : 'not_requested';

    // ── Send emails via Resend ────────────────────────────────────────────
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      logError('simulateur', 'RESEND_API_KEY missing');
      return NextResponse.json({ ok: false, success: false, error: 'RESEND_API_KEY non configurée.' }, { status: 500 });
    }

    const resend    = new Resend(apiKey);
    const timestamp = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });

    // ── ÉTAPE 1 : Génération PDF ──────────────────────────────────────────
    let pdfBuffer: Buffer;
    try {
      pdfBuffer = await generateSimulateurPDF(result);
    } catch (pdfErr: unknown) {
      const msg = pdfErr instanceof Error ? pdfErr.message : JSON.stringify(pdfErr);
      logError('simulateur pdf failed', msg);
      return NextResponse.json({ ok: false, success: false, error: 'Le PDF n’a pas pu être généré. Réessaie dans un instant.' }, { status: 500 });
    }

    // ── ÉTAPE 2 : Envoi emails via Resend ────────────────────────────────
    try {
      const [adminResult, userResult] = await Promise.all([

        // ── Admin notification ────────────────────────────────────────────
        resend.emails.send({
          from:    FROM,
          to:      ADMIN,
          subject: `[Simulateur] Budget — ${joinWaitlist ? email : 'PDF seul'} · ${villeName} · ${total}€/mois`,
          html: renderAdminEmail({
            title: 'Simulation de budget',
            rows: [
              ['Email', joinWaitlist ? `${email} (liste d’attente)` : 'non conservé (PDF seul)'],
              ['Ville', villeName], ['Logement', logementName], ['Niveau', niveauName], ['Pays', paysName],
              ['Paiement des frais', paiement_frais], ['Budget total', `${total} € par mois`],
              ['CAF estimée', `${cafMid} €`], ['Reste à financer', `${reste} €`], ['Date', timestamp],
            ],
          }),
        }),

        // ── Budget email to user (template + PDF joint) ──────────────────
        resend.emails.send({
          from:    FROM,
          to:      email,
          subject: budgetSubject(result),
          headers: {
            'X-Entity-Ref-ID':  `dalili-budget-${Date.now()}`,
            'List-Unsubscribe': '<mailto:unsubscribe@dalili.study?subject=unsubscribe>',
          },
          text:    budgetText(result),
          html:    renderBudgetResultEmail(result),
          attachments: [
            {
              filename:    `budget-dalili-${villeName.toLowerCase().replace(/\s+/g, '-')}-2026.pdf`,
              content:     pdfBuffer.toString('base64'),
              contentType: 'application/pdf',
            },
          ],
        }),

      ]);
      for (const [recipient, result] of [['admin', adminResult], ['user', userResult]] as const) {
        if (result.error) logError('simulateur email failed', result.error, { recipient });
      }

    } catch (resendErr: unknown) {
      const msg = resendErr instanceof Error ? resendErr.message : JSON.stringify(resendErr);
      logError('simulateur email failed', msg);
      return NextResponse.json({ ok: false, success: false, error: 'L’email n’a pas pu être envoyé. Réessaie dans un instant.' }, { status: 500 });
    }

    return NextResponse.json({ ok: true, success: true, waitlist });
  } catch (err) {
    logError('simulateur', err);
    return NextResponse.json({ ok: false, success: false, error: 'Erreur serveur.' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
