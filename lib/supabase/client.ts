import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";

let client: SupabaseClient | null = null;

/**
 * Browser Supabase client (session in cookies, refreshed automatically).
 * Returns null when Supabase isn't configured, so callers can fall back.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || typeof window === "undefined") return null;
  client ??= createBrowserClient(supabaseUrl, supabaseAnonKey);
  return client;
}
