// Alerts for the groups « on request » of the DALILI app (supabase/migrations/20261229180000_alertes_groupes.sql in
// dalili-app). The database reports « U asked to join group G » or « U was accepted in G ». Everything is re-read
// here before sending. A refusal never rings: the student reads it in the app.

import { createHash } from 'crypto';
import { once, pushTo, shortName } from '@/lib/notify';
import { supabaseAdmin } from '@/lib/supabase-admin';

type GroupRow = { id: string; name: string; privacy: string; created_by: string | null };

async function readGroup(groupId: string): Promise<GroupRow | null> {
  const { data } = await supabaseAdmin.from('groups').select('id, name, privacy, created_by').eq('id', groupId).maybeSingle();
  return (data as GroupRow | null) ?? null;
}

/** One stable id per (event, group, person, day): asking, cancelling and asking again rings once a day at most. */
function subject(event: string, groupId: string, userId: string): string {
  const day = new Date().toISOString().slice(0, 10);
  const h = createHash('sha256').update(`${event}:${groupId}:${userId}:${day}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

/** A student asks to join: the mentor who created the group is told, while the request still waits. */
export async function notifyGroupRequest(groupId: string, studentId: string): Promise<number> {
  const { count } = await supabaseAdmin
    .from('group_requests')
    .select('*', { count: 'exact', head: true })
    .eq('group_id', groupId)
    .eq('user_id', studentId)
    .eq('status', 'pending');
  if (!count) return 0;
  const group = await readGroup(groupId);
  if (!group?.created_by || group.created_by === studentId) return 0;

  // Blocked either way: the request is hidden from the mentor, nothing rings.
  const { count: blocked } = await supabaseAdmin
    .from('mentorat_blocks')
    .select('*', { count: 'exact', head: true })
    .or(`and(blocker_id.eq.${studentId},blocked_id.eq.${group.created_by}),and(blocker_id.eq.${group.created_by},blocked_id.eq.${studentId})`);
  if (blocked) return 0;
  if (!(await once(subject('group_request_created', groupId, studentId), 'group_request_created'))) return 0;

  const { data: p } = await supabaseAdmin.from('profiles').select('first_name, last_name').eq('id', studentId).maybeSingle();
  return pushTo(group.created_by, {
    title: `${shortName(p?.first_name, p?.last_name)} demande à entrer`,
    body: `Dans ton groupe « ${group.name} ». Touche pour répondre.`,
    url: `/(app)/groupe/${group.id}`,
    role: 'mentor',
  });
}

/** The mentor accepted: the student is told, if they are really a member now. */
export async function notifyGroupAccepted(groupId: string, studentId: string): Promise<number> {
  const { count } = await supabaseAdmin
    .from('group_members')
    .select('*', { count: 'exact', head: true })
    .eq('group_id', groupId)
    .eq('user_id', studentId);
  if (!count) return 0;
  const group = await readGroup(groupId);
  if (!group) return 0;
  if (!(await once(subject('group_request_accepted', groupId, studentId), 'group_request_accepted'))) return 0;
  return pushTo(studentId, {
    title: 'Ta demande est acceptée',
    body: `Tu fais partie du groupe « ${group.name} ». Dis bonjour !`,
    url: `/(app)/groupe/${group.id}`,
  });
}
