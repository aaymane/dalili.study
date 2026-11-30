import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Server-only — NEVER import this from client components
// Uses SUPABASE_SECRET_KEY (sb_secret_*) which bypasses RLS
//
// Créé à la première utilisation, pas au chargement du module : `next build` importe les routes
// pour collecter leurs données, et la clé secrète n'existe qu'en Production sur Vercel (volontairement :
// les déploiements de préproduction ne doivent pas avoir un accès complet à la base). Sans ce report,
// tout build de préproduction échouait (« Failed to collect page data for /api/admin/waitlist »).
// L'API exposée est inchangée : `supabaseAdmin.from(...)`, `supabaseAdmin.storage`, etc.

type AdminClient = SupabaseClient;

let client: AdminClient | null = null;

function getClient(): AdminClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error(
      'supabaseAdmin indisponible : NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SECRET_KEY manquant ' +
      '(attendu en préproduction Vercel, où la clé secrète n’est pas exposée).',
    );
  }
  client = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  return client;
}

export const supabaseAdmin: AdminClient = new Proxy({} as AdminClient, {
  get(_target, prop) {
    const c = getClient();
    const value = Reflect.get(c, prop, c);
    return typeof value === 'function' ? value.bind(c) : value;
  },
});
