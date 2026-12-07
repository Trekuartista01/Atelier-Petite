import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType, User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/lib/routes";
import { safeReturnPath } from "@/lib/auth-redirect";
import { RECOVERY_COOKIE, RECOVERY_MAX_AGE } from "@/lib/auth/constants";
import { EMAIL_LINK_PARAM, EMAIL_LINK_VALUE } from "@/lib/auth/email-links";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";
import { rateLimit } from "@/lib/server/rate-limit";

const EMAIL_OTP_TYPES: EmailOtpType[] = ["signup", "email", "recovery", "email_change", "invite", "magiclink"];

/**
 * Auth callback for:
 *  - Google OAuth (PKCE): ?code=…
 *  - email links with the recommended token_hash template: ?token_hash=…&type=signup|email|recovery|email_change
 *  - email links in the default PKCE form: ?code=…&lloji=email
 * The session is written to cookies on the redirect response. Recovery links go to /rivendos-fjalekalimin
 * with a short-lived recovery cookie; everything else returns to ?kthehu= (safeReturnPath).
 * Failures land on /hyr?gabim=google (OAuth) or /hyr?gabim=lidhja (used or expired email link).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const origin = request.nextUrl.origin;

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const rawType = params.get("type");
  const type = EMAIL_OTP_TYPES.find((t) => t === rawType);
  const back = safeReturnPath(params.get("kthehu"));
  const isEmailLink = Boolean(tokenHash) || params.get(EMAIL_LINK_PARAM) === EMAIL_LINK_VALUE;
  // token_hash links say so in `type`; PKCE recovery links carry kthehu=/rivendos-fjalekalimin (set by the forgot form).
  const isRecovery = type === "recovery" || (isEmailLink && !tokenHash && back === routes.resetPassword);

  const failed = () => NextResponse.redirect(new URL(`${routes.login}?gabim=${isEmailLink ? "lidhja" : "google"}`, origin));
  if (!isSupabaseConfigured || params.has("error") || !(code || (tokenHash && type))) return failed();
  if (!(await rateLimit("authCallback"))) return failed();

  const response = NextResponse.redirect(new URL(isRecovery ? routes.resetPassword : back, origin));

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

  let user: User | null = null;
  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return failed();
    user = data.user;
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return failed();
    user = data.user;
  }
  if (!user) return failed();

  if (isRecovery) {
    response.cookies.set(RECOVERY_COOKIE, user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: RECOVERY_MAX_AGE,
    });
  }
  return response;
}
