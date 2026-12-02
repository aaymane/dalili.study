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
// Écritures simultanées : verrou optimiste sur `metadata.signups` (applyWaitlistSignup, testé dans
// scripts/waitlist.test.mjs) ; aucune requête ne peut effacer l'historique écrit par une autre.
// Solution durable recommandée par l'audit de l'app : une table d'événements `tool_results`
// (migration par le circuit de l'app, sur feu vert du fondateur).

import { supabaseAdmin } from '@/lib/supabase-admin';
import { logError } from '@/lib/log';
import { applyWaitlistSignup, type SignupContext, type SignupOutcome, type WaitlistStore } from '@/lib/waitlist-metadata';

export { toWaitlistSource, safeInternalPath, WAITLIST_SOURCES, type WaitlistSource } from '@/lib/waitlist-metadata';

/** Résultat renvoyé aux formulaires : seul `new` déclenche l'événement de conversion `waitlist_signup`. */
export type WaitlistResult = SignupOutcome | 'failed';

const store: WaitlistStore = {
  async insertIfNew(row) {
    const { data, error } = await supabaseAdmin
      .from('waitlist')
      .upsert(row, { onConflict: 'email', ignoreDuplicates: true })
      .select('id');
    if (error) throw error;
    return (data?.length ?? 0) > 0;
  },
  async read(email) {
    const { data, error } = await supabaseAdmin.from('waitlist').select('source, metadata').eq('email', email).maybeSingle();
    if (error) throw error;
    return data;
  },
  async updateIfVersion(email, version, patch) {
    const query = supabaseAdmin.from('waitlist').update(patch).eq('email', email);
    const guarded = version === null ? query.is('metadata->signups', null) : query.eq('metadata->>signups', String(version));
    const { data, error } = await guarded.select('id');
    if (error) throw error;
    return (data?.length ?? 0) > 0;
  },
};

/** Enregistre une inscription ; les erreurs sont journalisées sans donnée personnelle. */
export async function recordWaitlistSignup(email: string, signup: SignupContext): Promise<WaitlistResult> {
  try {
    return await applyWaitlistSignup(store, email, signup, new Date().toISOString());
  } catch (err) {
    logError('waitlist signup failed', err, { source: signup.source });
    return 'failed';
  }
}
