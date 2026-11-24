"use client";

import { useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth";
import type { UserProfile } from "@/types/shop";

/** Google profile → our UserProfile. Google sends given_name/family_name; fall back to full_name, then the email. */
function toProfile(user: User): UserProfile {
  const meta = user.user_metadata ?? {};
  const fullName: string = meta.full_name ?? meta.name ?? "";
  const [first = "", ...rest] = fullName.trim().split(/\s+/);
  const email = user.email ?? meta.email ?? "";
  return {
    id: user.id,
    email,
    firstName: meta.given_name ?? (first || email.split("@")[0]),
    lastName: meta.family_name ?? rest.join(" "),
    phone: user.phone || undefined,
    createdAt: user.created_at,
  };
}

/**
 * Mirrors the Supabase session (Google sign-in) into the auth store, so the account area and
 * checkout work unchanged. Mounted once in the root layout; renders nothing.
 */
export function SupabaseAuthSync() {
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const store = useAuthStore.getState;
    let lastUserId: string | null = null;

    const apply = (user: User | null) => {
      if (user) {
        lastUserId = user.id;
        store().syncExternalUser(toProfile(user));
      } else if (lastUserId) {
        store().clearExternalUser(lastUserId);
        lastUserId = null;
      }
    };

    // Fires INITIAL_SESSION on subscribe, then SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED / USER_UPDATED.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      apply(session?.user ?? null);
      if (event === "INITIAL_SESSION") store().markSessionChecked();
    });

    // A stored Google user whose session is gone (expired, signed out elsewhere) is signed out here too.
    void supabase.auth.getUser().then(({ data: { user } }) => {
      const current = store().user;
      if (!user && current && isUuid(current.id)) store().clearExternalUser(current.id);
      store().markSessionChecked();
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return null;
}

/** Supabase user ids are UUIDs; mock users are "user-…". */
const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
