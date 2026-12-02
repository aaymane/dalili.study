// Account deletion from the app (App Store guideline 5.1.1(v), RGPD art. 17).
// Every table linked to auth.users cascades, except what is handled here first:
// profile photos, mentor application documents, the student's document vault, message attachments and group post
// photos (Storage never cascades),
// and the mentor card (it would only be detached).
// Groups and events the student created stay, detached from their name.
// Questions asked to Dalili IA are already anonymous (assistant_queries has no user id).

import { json, preflight, requireUser } from '@/lib/assistant/app-auth';
import { purgeUserFiles } from '@/lib/attachments';
import { purgeMentorDocuments } from '@/lib/mentor-documents';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { purgeVault } from '@/lib/vault';
import { logError } from '@/lib/log';

export const runtime = 'nodejs';

export function OPTIONS() {
  return preflight();
}

export async function DELETE(request: Request): Promise<Response> {
  const auth = await requireUser(request);
  if ('error' in auth) return auth.error;
  const fail = (step: string, error: unknown) => {
    logError('account deletion failed', error, { step });
    return json({ error: 'Suppression impossible pour le moment. Réessaie dans quelques minutes.' }, 503);
  };

  const avatars = supabaseAdmin.storage.from('avatars');
  const { data: files, error: listError } = await avatars.list(auth.userId, { limit: 1000 });
  if (listError) return fail('list avatars', listError);
  if (files.length) {
    const { error } = await avatars.remove(files.map(f => `${auth.userId}/${f.name}`));
    if (error) return fail('remove avatars', error);
  }

  const documents = await purgeMentorDocuments(auth.userId);
  if (documents) return fail('mentor documents', documents.error);

  const vault = await purgeVault(auth.userId);
  if (vault) return fail('document vault', vault.error);

  // Before the mentor card goes: its conversations are found through it.
  const shared = await purgeUserFiles(auth.userId);
  if (shared) return fail('attachments and post photos', shared.error);

  const { error: mentorError } = await supabaseAdmin.from('mentors').delete().eq('user_id', auth.userId);
  if (mentorError) return fail('mentor card', mentorError);

  const { error: userError } = await supabaseAdmin.auth.admin.deleteUser(auth.userId);
  if (userError) return fail('auth user', userError);

  return json({ ok: true });
}
