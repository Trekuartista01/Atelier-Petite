import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { routes } from "@/lib/routes";
import { safeReturnPath } from "@/lib/auth-redirect";
import { localAdminEnabled } from "@/lib/admin/retired";
import { PATHNAME_HEADER } from "@/lib/auth/constants";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/*
 * Server-side auth checks. These are the real security boundary: proxy.ts only refreshes the
 * session (plus a convenience redirect). All of them read cookies, so call them inside a
 * <Suspense> boundary, a Server Function or a Route Handler, never inside "use cache".
 */

/**
 * The signed-in user, verified with the Supabase Auth server (getUser, never getSession,
 * which trusts the cookie without checking it). Null when logged out or Supabase isn't set up.
 * Memoised per request only (React cache), so a layout and its page share one lookup.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  return error ? null : data.user;
});

/**
 * The signed-in user, or a redirect to /hyr?kthehu=<returnTo>. Without returnTo, comes back
 * to the current path (set by proxy.ts). safeReturnPath keeps it a same-site relative path.
 */
export async function requireUser(returnTo?: string): Promise<User> {
  const user = await getCurrentUser();
  if (user) return user;

  const back = safeReturnPath(returnTo ?? (await headers()).get(PATHNAME_HEADER), routes.account);
  redirect(`${routes.login}?kthehu=${encodeURIComponent(back)}`);
}

export type AdminSession = { user: User; mfaVerified: boolean };

/**
 * A signed-in admin (profiles.role = 'admin', read with the user's own session, so RLS applies).
 * Anyone else, logged out included, gets a 404: /admin is never revealed by a login redirect.
 *
 * The admin must also have passed MFA in this session (aal2). An admin at aal1 is sent to
 * /admin/mfa; only that page passes `{ mfa: false }`. The database enforces aal2 for admin
 * writes as well (is_admin_mfa(), see supabase/migrations), so this is not the only check.
 */
export async function requireAdmin({ mfa = true }: { mfa?: boolean } = {}): Promise<AdminSession> {
  // Retired in production: Zana's admin is the only admin (lib/admin/retired.ts).
  if (!localAdminEnabled) notFound();
  const user = await getCurrentUser();
  if (!user) notFound();

  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();
  const { data, error } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (error || data?.role !== "admin") notFound();

  // Reads the aal claim of the session's access token, which getUser() above has just verified.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const mfaVerified = aal?.currentLevel === "aal2";
  if (mfa && !mfaVerified) redirect(routes.admin.mfa);

  return { user, mfaVerified };
}
