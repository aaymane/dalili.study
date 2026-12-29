// Push notifications to the DALILI app, sent by the server only (service key) after it has checked in the
// database that the event really happened. Expo Push Service is free; tokens come from public.push_tokens
// (supabase/migrations/20261024100000_notifications.sql in dalili-app).

import { createHash } from 'crypto';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { logError } from '@/lib/log';

export type NotifyEvent =
  | 'booking_created'
  | 'booking_confirmed'
  | 'booking_declined'
  | 'booking_cancelled'
  | 'mentor_validated'
  | 'message_created'
  | 'call_started'
  | 'post_liked'
  | 'comment_created'
  | 'group_request_created'
  | 'group_request_accepted';

export interface PushMessage {
  title: string;
  body: string;
  /** Expo Router path opened when the notification is tapped. */
  url: string;
  /** Switches the app to this role first (a mentor request opens the Mentor space). */
  role?: 'student' | 'mentor';
}

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

/**
 * Records that this alert is being sent. Returns false if it already was:
 * the same request never notifies twice, even if the app calls again.
 */
export async function once(subjectId: string, event: NotifyEvent): Promise<boolean> {
  const { error } = await supabaseAdmin.from('notification_events').insert({ subject_id: subjectId, event });
  if (!error) return true;
  if (error.code === '23505') return false;
  logError('notification_events insert failed', error);
  return false;
}

/** Sends to every phone of this account. Phones where the app was removed are forgotten. */
export async function pushTo(userId: string, message: PushMessage): Promise<number> {
  const { data: rows, error } = await supabaseAdmin.from('push_tokens').select('token').eq('user_id', userId);
  if (error) {
    logError('push_tokens read failed', error);
    return 0;
  }
  const tokens = (rows ?? []).map(r => r.token as string);
  if (tokens.length === 0) return 0;

  const res = await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(
      tokens.map(to => ({
        to,
        title: message.title,
        body: message.body,
        sound: 'default',
        data: { url: message.url, role: message.role ?? null },
      }))
    ),
  }).catch(err => {
    logError('Expo push failed', err);
    return null;
  });
  if (!res?.ok) return 0;

  const json = (await res.json().catch(() => null)) as { data?: { status: string; details?: { error?: string } }[] } | null;
  const tickets = json?.data ?? [];
  const gone = tickets.map((t, i) => (t.details?.error === 'DeviceNotRegistered' ? tokens[i] : null)).filter((t): t is string => !!t);
  if (gone.length) await supabaseAdmin.from('push_tokens').delete().in('token', gone);
  return tickets.filter(t => t.status === 'ok').length;
}

/** « samedi 24 octobre à 12h00 », in Paris time (mentors live in France). */
export function parisWhen(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).replace(':', 'h');
  return `${date} à ${time}`;
}

/** « samedi 24 octobre », without the hour: a student abroad may not be on Paris time. */
export function dayOnly(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });
}

// ── What happened on a call request, and who must hear about it ────────────────────────────────────────────
// Shared by /api/v1/notify (the app, as a fallback) and /api/hooks/notify (the database webhook). Everything is
// re-read from the database: the request only says « look at booking X ».

export type BookingKind = 'booking_created' | 'booking_answered' | 'booking_cancelled';

/** « Aymen A. », or « Un·e étudiant·e » when the profile has no first name yet. */
export function shortName(first?: string | null, last?: string | null) {
  const f = first?.trim();
  if (!f) return 'Un·e étudiant·e';
  const l = last?.trim();
  return l ? `${f} ${l[0].toUpperCase()}.` : f;
}

/**
 * Notifies the other side of a call request, once. `callerId` (app route) must be the person who acted:
 * the student for a new or cancelled request, the mentor for an answer. The webhook passes none: the database
 * itself reported the change. Returns how many phones received it.
 */
export async function notifyBooking(bookingId: string, kind: BookingKind, callerId?: string): Promise<number> {
  const { data: b, error } = await supabaseAdmin
    .from('bookings')
    .select('id, student_id, starts_at, topic, status, cancelled_by, mentors(user_id, first_name)')
    .eq('id', bookingId)
    .maybeSingle();
  if (error || !b) return 0;
  const mentor = (Array.isArray(b.mentors) ? b.mentors[0] : b.mentors) as { user_id: string | null; first_name: string } | null;
  if (!mentor?.user_id) return 0;
  const byStudent = callerId === undefined || callerId === b.student_id;
  const byMentor = callerId === undefined || callerId === mentor.user_id;

  let to: string | null = null;
  let event: NotifyEvent | null = null;
  let message: PushMessage | null = null;

  if (kind === 'booking_created' && byStudent && b.status === 'pending') {
    const { data: p } = await supabaseAdmin.from('profiles').select('first_name, last_name').eq('id', b.student_id).maybeSingle();
    to = mentor.user_id;
    event = 'booking_created';
    message = {
      title: 'Nouvelle demande d’appel',
      body: `${shortName(p?.first_name, p?.last_name)} · ${b.topic} · ${parisWhen(b.starts_at)}`,
      url: '/(app)/(tabs)',
      role: 'mentor',
    };
  } else if (kind === 'booking_answered' && byMentor && (b.status === 'confirmed' || (b.status === 'cancelled' && b.cancelled_by !== 'student'))) {
    to = b.student_id;
    event = b.status === 'confirmed' ? 'booking_confirmed' : 'booking_declined';
    message =
      b.status === 'confirmed'
        ? {
            title: `${mentor.first_name} a accepté ton appel`,
            body: `Rendez-vous ${dayOnly(b.starts_at)}. L’heure exacte est sur ton accueil.`,
            url: '/(app)/(tabs)',
            role: 'student',
          }
        : {
            title: `${mentor.first_name} n’est pas disponible`,
            body: 'Propose un autre moment, ou demande à un autre mentor.',
            url: '/(app)/(tabs)/explorer',
            role: 'student',
          };
  } else if (kind === 'booking_cancelled' && byStudent && b.status === 'cancelled' && b.cancelled_by !== 'mentor') {
    const { data: p } = await supabaseAdmin.from('profiles').select('first_name').eq('id', b.student_id).maybeSingle();
    to = mentor.user_id;
    event = 'booking_cancelled';
    message = {
      title: 'Demande annulée',
      body: `${p?.first_name?.trim() || 'L’étudiant·e'} a annulé l’appel du ${parisWhen(b.starts_at)}.`,
      url: '/(app)/(tabs)',
      role: 'mentor',
    };
  }

  // Wrong person or wrong state: nothing to send.
  if (!to || !event || !message) return 0;
  if (!(await once(b.id, event))) return 0;
  return pushTo(to, message);
}

/** A mentor sheet has just been validated: the mentor learns that students can now find them (once). */
export async function notifyMentorValidated(mentorId: string): Promise<number> {
  const { data: m } = await supabaseAdmin.from('mentors').select('id, user_id, city, is_active').eq('id', mentorId).maybeSingle();
  if (!m?.user_id || !m.is_active) return 0;
  if (!(await once(m.id, 'mentor_validated'))) return 0;
  return pushTo(m.user_id, {
    title: 'Ta fiche mentor est en ligne',
    body: `Les étudiants de ${m.city} peuvent maintenant te proposer un appel. Merci d’être là pour eux.`,
    url: '/(app)/(tabs)',
    role: 'mentor',
  });
}

/** The mentor has just opened the call room: the student is told they are expected (once per call). */
export async function notifyCallStarted(bookingId: string): Promise<number> {
  const { data: b } = await supabaseAdmin
    .from('bookings')
    .select('id, student_id, status, call_started_at, mentors(first_name)')
    .eq('id', bookingId)
    .maybeSingle();
  const mentor = (Array.isArray(b?.mentors) ? b?.mentors[0] : b?.mentors) as { first_name: string } | null;
  if (!b || !mentor || b.status !== 'confirmed' || !b.call_started_at) return 0;
  if (!(await once(b.id, 'call_started'))) return 0;
  return pushTo(b.student_id, {
    title: `${mentor.first_name} t’attend dans le salon`,
    body: 'Ton appel commence. Touche pour le rejoindre.',
    url: `/(app)/appel/${b.id}`,
    role: 'student',
  });
}

// ── A new message between a student and their mentor ─────────────────────────────────────────────────────────
// (supabase/migrations/20261029100000_messagerie.sql in dalili-app). One alert per unread burst: only the first
// message the other person has not read yet rings, the following ones wait until they open the conversation.

const preview = (text: string) => (text.length > 120 ? `${text.slice(0, 117).trimEnd()}…` : text);
/** A message can be only an attachment: the alert names it. */
const messagePreview = (m: { body: string; attachment_name?: string | null; attachment_type?: string | null }) =>
  m.body?.trim() ? preview(m.body) : m.attachment_type === 'application/pdf' ? `📎 ${m.attachment_name ?? 'Document'}` : '📷 Photo';

/** `callerId` (app route) must be the sender; the webhook passes none: the database itself reported the message. */
export async function notifyMessage(messageId: string, callerId?: string): Promise<number> {
  // `*`: works before and after the attachments migration (its columns arrive with it).
  const { data: msg } = await supabaseAdmin.from('messages').select('*').eq('id', messageId).maybeSingle();
  if (!msg || (callerId !== undefined && callerId !== msg.sender_id)) return 0;
  const { data: c } = await supabaseAdmin
    .from('conversations')
    .select('id, student_id, student_read_at, mentor_read_at, mentors(user_id, first_name, is_active)')
    .eq('id', msg.conversation_id)
    .maybeSingle();
  const mentor = (Array.isArray(c?.mentors) ? c?.mentors[0] : c?.mentors) as { user_id: string | null; first_name: string; is_active: boolean } | null;
  if (!c || !mentor?.user_id || !mentor.is_active) return 0;

  const fromStudent = msg.sender_id === c.student_id;
  if (!fromStudent && msg.sender_id !== mentor.user_id) return 0;
  const to = fromStudent ? mentor.user_id : c.student_id;
  const readAt = fromStudent ? c.mentor_read_at : c.student_read_at;

  // Blocked either way: the conversation is hidden from both, nothing rings.
  const { count: blocked } = await supabaseAdmin
    .from('mentorat_blocks')
    .select('*', { count: 'exact', head: true })
    .or(`and(blocker_id.eq.${msg.sender_id},blocked_id.eq.${to}),and(blocker_id.eq.${to},blocked_id.eq.${msg.sender_id})`);
  if (blocked) return 0;

  const { count: earlier } = await supabaseAdmin
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .eq('conversation_id', c.id)
    .eq('sender_id', msg.sender_id)
    .gt('created_at', readAt)
    .lt('created_at', msg.created_at);
  if (earlier) return 0;
  if (!(await once(msg.id, 'message_created'))) return 0;

  let name = mentor.first_name;
  if (fromStudent) {
    const { data: p } = await supabaseAdmin.from('profiles').select('first_name, last_name').eq('id', c.student_id).maybeSingle();
    name = shortName(p?.first_name, p?.last_name);
  }
  return pushTo(to, {
    title: `${name} t’a écrit`,
    body: messagePreview(msg),
    url: `/(app)/messages/${c.id}`,
    role: fromStudent ? 'mentor' : 'student',
  });
}

// ── Community: a like or a comment on your post ─────────────────────────────────────────────────────────────
// (supabase/migrations/20261109120000_alertes_communaute.sql in dalili-app). Only the post author is told, never
// for their own like or comment, and only while they are still in the group. No role switch: the community
// is the same for students and mentors.

/** « Salma B. », or « Un membre du groupe » when the profile has no first name yet. */
async function memberName(userId: string): Promise<string> {
  const { data: p } = await supabaseAdmin.from('profiles').select('first_name, last_name').eq('id', userId).maybeSingle();
  const f = p?.first_name?.trim();
  if (!f) return 'Un membre du groupe';
  const l = p?.last_name?.trim();
  return l ? `${f} ${l[0].toUpperCase()}.` : f;
}

async function isMember(groupId: string, userId: string): Promise<boolean> {
  const { count } = await supabaseAdmin
    .from('group_members')
    .select('*', { count: 'exact', head: true })
    .eq('group_id', groupId)
    .eq('user_id', userId);
  return !!count;
}

type PostRow = { id: string; group_id: string; author_id: string; body: string | null; image_path: string | null };

async function readPost(postId: string): Promise<PostRow | null> {
  const { data } = await supabaseAdmin.from('posts').select('id, group_id, author_id, body, image_path').eq('id', postId).maybeSingle();
  return (data as PostRow | null) ?? null;
}

/** « « Qui a fait sa CAF ? » », or « Ta photo » for a post that is only a photo. */
const postPreview = (p: PostRow) => (p.body?.trim() ? `« ${preview(p.body.trim())} »` : 'Ta photo');
const postUrl = (p: PostRow) => `/(app)/post/${p.id}?groupId=${p.group_id}`;

/** A like has no id of its own: one stable id per (post, person), so unlike + like again never rings twice. */
function likeSubject(postId: string, likerId: string): string {
  const h = createHash('sha256').update(`like:${postId}:${likerId}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

/** `likerId` is the caller (app route) or `by` from the database webhook. The like must still be there. */
export async function notifyLike(postId: string, likerId: string): Promise<number> {
  const { count } = await supabaseAdmin
    .from('post_likes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', postId)
    .eq('user_id', likerId);
  if (!count) return 0;
  const post = await readPost(postId);
  if (!post || post.author_id === likerId) return 0;
  if (!(await isMember(post.group_id, post.author_id))) return 0;
  if (!(await once(likeSubject(postId, likerId), 'post_liked'))) return 0;
  return pushTo(post.author_id, {
    title: `${await memberName(likerId)} a aimé ta publication`,
    body: postPreview(post),
    url: postUrl(post),
  });
}

/** `callerId` (app route) must be the comment's author; the webhook passes none. */
export async function notifyComment(commentId: string, callerId?: string): Promise<number> {
  const { data: c } = await supabaseAdmin.from('comments').select('id, post_id, author_id, body').eq('id', commentId).maybeSingle();
  if (!c || (callerId !== undefined && callerId !== c.author_id)) return 0;
  const post = await readPost(c.post_id);
  if (!post || post.author_id === c.author_id) return 0;
  if (!(await isMember(post.group_id, post.author_id))) return 0;
  if (!(await once(c.id, 'comment_created'))) return 0;
  return pushTo(post.author_id, {
    title: `${await memberName(c.author_id)} a commenté ta publication`,
    body: preview(c.body),
    url: postUrl(post),
  });
}
