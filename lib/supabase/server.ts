import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";

/**
 * Supabase client for Server Components, Server Functions and Route Handlers, bound to the
 * request's auth cookies. Returns null when Supabase isn't configured.
 *
 * Reads cookies(), so with cacheComponents it must run inside a <Suspense> boundary (or a
 * Server Function / Route Handler), and nothing it returns may go into a "use cache" scope.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  // Read cookies first, even when Supabase isn't configured: it marks every caller as
  // request-time, so an auth result can never be prerendered at build time.
  const cookieStore = await cookies();
  // supabase-js reads the clock (Date.now) to check token expiry. With cacheComponents that is
  // only allowed after connection(), which marks the caller as rendered per request.
  await connection();
  if (!isSupabaseConfigured) return null;

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. Safe to ignore:
          // proxy.ts refreshes the session and writes the cookies on every request.
        }
      },
    },
  });
}
