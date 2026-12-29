import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { logError } from '@/lib/log';
import { renderAdminEmail } from '@/emails/AdminEmail';
import { TEAM_INBOX } from '@/lib/email-addresses';
import { isAdmin, unauthorized } from '@/lib/admin-auth';

// Diagnostic Resend réservé à l'administrateur : en-tête x-admin-token comparé en temps constant
// (lib/admin-auth.ts, comme /api/admin/*). Aucun jeton dans l'URL, aucune donnée journalisée.
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized();

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      success: false,
      error: 'RESEND_API_KEY non définie dans les variables Vercel',
      fix: 'Vercel → Settings → Environment Variables → ajouter RESEND_API_KEY',
    }, { status: 500 });
  }

  const resend = new Resend(apiKey);

  // Test 1 — vérifier le domaine
  let domainStatus = null;
  try {
    const domains = await resend.domains.list();
    domainStatus = domains.data?.data?.map(d => ({
      name: d.name,
      status: d.status,
    }));
  } catch (e: unknown) {
    logError('test-email domain check failed', e);
  }

  // Test 2 — envoyer un email minimal (sans fond noir, sans emoji)
  const ts = new Date().toISOString();

  try {
    const result = await resend.emails.send({
      from: 'Dalili <bonjour@dalili.study>',
      to:   [TEAM_INBOX],
      subject: `Dalili — Test livraison ${ts}`,
      headers: {
        'X-Entity-Ref-ID': `test-${Date.now()}`,
        'List-Unsubscribe': '<mailto:unsubscribe@dalili.study>',
      },
      html: renderAdminEmail({ title: 'Test de livraison', rows: [['Résultat', 'Resend fonctionne depuis Vercel.'], ['Date', ts]] }),
      text: `Dalili — Test de livraison\nHorodatage: ${ts}\nEnvironnement: ${process.env.NODE_ENV}`,
    });


    if (result.error) {
      return NextResponse.json({
        success: false,
        error: result.error,
        domainStatus,
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      emailId: result.data?.id,
      sentTo: TEAM_INBOX,
      timestamp: ts,
      domainStatus,
      note: 'Email envoyé — verifie ta boite et les SPAMS. Si pas recu dans 2 min → domaine ou quota Resend.',
    });

  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({
      success: false,
      error: err.message,
      domainStatus,
    }, { status: 500 });
  }
}
