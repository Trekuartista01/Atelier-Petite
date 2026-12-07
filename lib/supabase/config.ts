/*
 * Supabase project settings. NEXT_PUBLIC_* values are inlined at build time, so they must be
 * referenced literally (no dynamic process.env lookups).
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False until both env vars are set; sign-in (Google and email) is unavailable until then. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** OAuth callback route (must be listed under Auth → URL Configuration → Redirect URLs in Supabase). */
export const AUTH_CALLBACK_PATH = "/auth/callback";
