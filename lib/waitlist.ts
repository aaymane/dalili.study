// Inscriptions à la liste d'attente (table `waitlist` de la base partagée dalili.web).
//
// DATA-003 (02/12/2026) : avant, chaque outil faisait son propre upsert qui écrasait `source` et
// `simulateur_data` ; l'origine réelle d'un inscrit était perdue dès qu'il utilisait un 2e outil.
// Désormais, sans migration :
//  - `source` garde la PREMIÈRE origine de l'inscription (attribution au premier contact) ;
//  - `simulateur_data` reste celui de cette première origine (l'admin l'affiche selon `source`),
//    mis à jour seulement quand le même outil est réutilisé ;
//  - `metadata` (jsonb, `{}` par défaut) cumule les autres origines, le dernier résultat de chaque
//    outil, le nombre d'inscriptions, la page du formulaire et la page d'entrée de la visite.
// Solution durable recommandée par l'audit de l'app : une table d'événements `tool_results`
// (migration par le circuit de l'app, sur feu vert du fondateur).

import { supabaseAdmin } from '@/lib/supabase-admin';
import { logError } from '@/lib/log';
import { mergeSignupMetadata, type SignupContext } from '@/lib/waitlist-metadata';

export { toWaitlistSource, safeInternalPath, WAITLIST_SOURCES, type WaitlistSource } from '@/lib/waitlist-metadata';

/**
 * Enregistre une inscription sans écraser l'origine d'un inscrit existant.
 * Renvoie false si la base a refusé l'écriture (l'erreur est journalisée sans donnée personnelle).
 */
export async function recordWaitlistSignup(email: string, signup: SignupContext): Promise<boolean> {
  const at = new Date().toISOString();

  // 1. Nouvel inscrit : insertion ; inscrit existant : rien n'est modifié à cette étape.
  const { data: inserted, error: insertError } = await supabaseAdmin
    .from('waitlist')
    .upsert(
      { email, source: signup.source, simulateur_data: signup.toolData ?? null, metadata: mergeSignupMetadata({}, signup, at) },
      { onConflict: 'email', ignoreDuplicates: true },
    )
    .select('id');
  if (insertError) {
    logError('waitlist insert failed', insertError, { source: signup.source });
    return false;
  }
  if (inserted && inserted.length > 0) return true;

  // 2. Inscrit existant : origine conservée, historique ajouté dans `metadata`.
  const { data: row, error: readError } = await supabaseAdmin
    .from('waitlist')
    .select('source, metadata')
    .eq('email', email)
    .maybeSingle();
  if (readError || !row) {
    logError('waitlist read failed', readError ?? 'row not found', { source: signup.source });
    return false;
  }
  const update: Record<string, unknown> = { metadata: mergeSignupMetadata(row.metadata, signup, at) };
  if (signup.toolData && row.source === signup.source) update.simulateur_data = signup.toolData;
  const { error: updateError } = await supabaseAdmin.from('waitlist').update(update).eq('email', email);
  if (updateError) {
    logError('waitlist update failed', updateError, { source: signup.source });
    return false;
  }
  return true;
}
