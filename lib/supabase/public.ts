import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";

/**
 * Anonymous Supabase client for PUBLIC catalogue reads (products, stock, collections, banners,
 * approved reviews). It carries no user cookies, so its results are the same for every visitor
 * and are safe to keep in a "use cache" scope. RLS still applies (anon role: published rows only).
 * Null when Supabase isn't configured.
 */
let client: SupabaseClient | null = null;

export function getPublicSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  client ??= createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}
