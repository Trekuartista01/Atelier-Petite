"use client";

import { useRouter } from "next/navigation";
import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore } from "@/store/auth";
import { useCartStore } from "@/store/cart";

export { safeReturnPath } from "@/lib/auth-redirect";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

/**
 * Auth state for the UI. `status` is "loading" until the Supabase session (and the account) has been
 * read, so guards never flash the logged-out UI for a signed-in user. Display only: the server checks
 * access (lib/auth/server.ts).
 */
export function useAuth() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const sessionChecked = useAuthStore((s) => s.sessionChecked);

  const status: AuthStatus = !hydrated ? "loading" : user ? "authenticated" : sessionChecked ? "unauthenticated" : "loading";
  return { user: hydrated ? user : null, status };
}

/** Signs out (Supabase + local caches), closes the cart, goes to `to` and refreshes server components. */
export function useSignOut() {
  const router = useRouter();
  return async (to: string) => {
    await useAuthStore.getState().signOut();
    useCartStore.getState().closeCart();
    router.replace(to);
    router.refresh();
  };
}
