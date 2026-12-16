import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/supabase/config";

/**
 * Service-role Supabase client: bypasses RLS. Server-only (the import above makes a client
 * import a build error) and the ONLY place SUPABASE_SERVICE_ROLE_KEY is read. Never NEXT_PUBLIC_.
 * Use it only after the caller has been authorised (requireUser / webhook secret) or, for guest
 * checkout, after validation, rate limits and bot checks (placeGuestOrderAction in app/pagesa/actions.ts).
 * Returns null when the key isn't configured.
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return null;
  return createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
