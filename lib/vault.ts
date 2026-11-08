// The student's document vault (« Mes documents » in the app): private bucket `vault`, one folder per account
// (supabase/migrations/20261108120000_coffre_documents.sql in dalili-app). Nobody but the owner reads it, the admin
// never shows it. The `vault_documents` rows cascade with the account; Storage never cascades, so the files are
// removed here when the account is deleted.

import { supabaseAdmin } from '@/lib/supabase-admin';

const BUCKET = 'vault';

/** Deletes every file of the account's folder (200 documents at most, plus a few unfinished uploads). */
export async function purgeVault(userId: string): Promise<{ error: unknown } | null> {
  const bucket = supabaseAdmin.storage.from(BUCKET);
  for (;;) {
    const { data: files, error: listError } = await bucket.list(userId, { limit: 1000 });
    if (listError) return { error: listError };
    if (!files.length) return null;
    const { error } = await bucket.remove(files.map(f => `${userId}/${f.name}`));
    if (error) return { error };
    if (files.length < 1000) return null;
  }
}
