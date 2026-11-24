"use client";

import { sq } from "@/content/sq";
import { useAuth } from "@/hooks/useAuth";
import type { DemoAccount } from "@/store/auth";

/**
 * MILESTONE 1 ONLY: flips the mock session. Rendered when NODE_ENV=development or
 * NEXT_PUBLIC_DEV_TOOLS=1 (see app/layout.tsx). Delete together with the mock auth in Milestone 2.
 */
export function AuthDevToggle({ demo }: { demo: DemoAccount }) {
  const { status, signIn, signOut } = useAuth();
  if (status === "loading") return null;
  const loggedIn = status === "authenticated";

  return (
    <button
      type="button"
      onClick={() => (loggedIn ? signOut() : signIn(demo))}
      title={sq.account.devHint}
      className="fixed bottom-3 left-3 z-30 flex items-center gap-2 border border-dashed border-brand-burgundy/50 bg-brand-cream/95 px-3 py-1.5 text-[0.6875rem] tracking-[0.08em] shadow-[0_4px_16px_-8px] shadow-brand-burgundy/40"
    >
      <span className={`h-2 w-2 rounded-full ${loggedIn ? "bg-brand-burgundy" : "border border-brand-burgundy"}`} aria-hidden />
      {sq.account.devToggle}: {loggedIn ? sq.account.devLoggedIn : sq.account.devLoggedOut}
    </button>
  );
}
