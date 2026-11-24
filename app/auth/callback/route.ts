import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/lib/routes";
import { safeReturnPath } from "@/lib/auth-redirect";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

/**
 * Google OAuth callback (PKCE). Supabase redirects here with ?code=…; we exchange it for a
 * session (written to cookies on the redirect response) and send the shopper back to ?kthehu=.
 * Any failure (cancelled consent, expired code, missing config) lands on /hyr?gabim=google.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const failed = () => NextResponse.redirect(new URL(`${routes.login}?gabim=google`, url.origin));

  const code = url.searchParams.get("code");
  if (!isSupabaseConfigured || !code || url.searchParams.has("error")) return failed();

  const response = NextResponse.redirect(new URL(safeReturnPath(url.searchParams.get("kthehu")), url.origin));

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // No-cache headers from @supabase/ssr: a response that sets auth cookies must never be cached.
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error ? failed() : response;
}
