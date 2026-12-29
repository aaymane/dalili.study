// Database webhook (supabase/migrations/20261024120000_notifications_webhook.sql in dalili-app): the database
// reports « booking X changed », « mentor sheet Y was validated », « message Z was sent », « post P was liked by U »
// (20261109120000_alertes_communaute.sql) or « comment C was written ». Protected by a shared secret kept in the
// database vault and in NOTIFY_WEBHOOK_SECRET (Vercel, Production only). Same checks and same once-only journal
// as the app route: the payload carries no personal data, everything is re-read here.

import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { notifyBooking, notifyComment, notifyLike, notifyMentorValidated, notifyMessage, type BookingKind } from '@/lib/notify';
import { notifyGroupAccepted, notifyGroupRequest } from '@/lib/notify-groups';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOOKING_KINDS: BookingKind[] = ['booking_created', 'booking_answered', 'booking_cancelled'];

function fromDatabase(request: Request): boolean {
  const expected = process.env.NOTIFY_WEBHOOK_SECRET;
  const given = request.headers.get('x-webhook-secret');
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request): Promise<Response> {
  if (!fromDatabase(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? '');
  const event = body?.event;
  if (!UUID_RE.test(id)) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });

  if (event === 'mentor_validated') return NextResponse.json({ sent: await notifyMentorValidated(id) });
  if (event === 'message_created') return NextResponse.json({ sent: await notifyMessage(id) });
  if (event === 'comment_created') return NextResponse.json({ sent: await notifyComment(id) });
  if (event === 'post_liked') {
    const by = String(body?.by ?? '');
    if (!UUID_RE.test(by)) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    return NextResponse.json({ sent: await notifyLike(id, by) });
  }
  // « U asked to join group G » / « U was accepted » (20261229180000_alertes_groupes.sql).
  if (event === 'group_request_created' || event === 'group_request_accepted') {
    const by = String(body?.by ?? '');
    if (!UUID_RE.test(by)) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    const send = event === 'group_request_created' ? notifyGroupRequest : notifyGroupAccepted;
    return NextResponse.json({ sent: await send(id, by) });
  }
  if (BOOKING_KINDS.includes(event)) return NextResponse.json({ sent: await notifyBooking(id, event) });
  return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
}
