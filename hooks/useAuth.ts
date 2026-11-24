"use client";

import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore } from "@/store/auth";

export { safeReturnPath } from "@/lib/auth-redirect";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

/**
 * Auth hook. `status` is "loading" until localStorage (and, with Supabase, the Google session)
 * has been read, so guards never flash the logged-out UI for a logged-in user.
 */
export function useAuth() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const signIn = useAuthStore((s) => s.signIn);
  const signOut = useAuthStore((s) => s.signOut);
  const sessionChecked = useAuthStore((s) => s.sessionChecked);

  // A stored user shows straight away; "logged out" waits until the Google session has been checked.
  const status: AuthStatus = !hydrated ? "loading" : user ? "authenticated" : sessionChecked ? "unauthenticated" : "loading";
  return { user: hydrated ? user : null, status, signIn, signOut };
}
