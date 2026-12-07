"use client";

import { useEffect } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ADDRESS_COLUMNS, PROFILE_COLUMNS, isUuid, toAddress, toProfile, type AddressRow, type ProfileRow } from "@/lib/account/mappers";
import { useAuthStore } from "@/store/auth";
import { useWishlistStore } from "@/store/wishlist";
import type { UserProfile } from "@/types/shop";

/** Fallback when the profile row can't be read: the auth user's own fields (display only). */
function profileFromAuth(user: User): UserProfile {
  const meta = user.user_metadata ?? {};
  const fullName: string = meta.full_name ?? meta.name ?? "";
  const [first = "", ...rest] = fullName.trim().split(/\s+/);
  const email = user.email ?? "";
  return {
    id: user.id,
    email,
    firstName: meta.given_name ?? meta.first_name ?? (first || email.split("@")[0]),
    lastName: meta.family_name ?? meta.last_name ?? rest.join(" "),
    phone: undefined,
    createdAt: user.created_at,
  };
}

/** Profile + addresses from Supabase (RLS: own rows only) into the auth store. */
async function loadAccount(supabase: SupabaseClient, user: User) {
  const [profile, addresses] = await Promise.all([
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", user.id).maybeSingle<ProfileRow>(),
    supabase.from("addresses").select(ADDRESS_COLUMNS).eq("user_id", user.id).order("created_at").returns<AddressRow[]>(),
  ]);
  useAuthStore.getState().setAccount(
    profile.data ? toProfile(profile.data) : profileFromAuth(user),
    (addresses.data ?? []).map(toAddress),
  );
}

/** Guest wishlist (this browser) → the account's wishlist_items, then switch the store to the account list. */
async function mergeWishlist(supabase: SupabaseClient, userId: string) {
  const wishlist = useWishlistStore.getState();
  const guestIds = wishlist.userId ? [] : wishlist.productIds;
  const toSave = guestIds.filter(isUuid); // product ids are UUIDs in Supabase
  if (toSave.length) {
    await supabase
      .from("wishlist_items")
      .upsert(
        toSave.map((product_id) => ({ user_id: userId, product_id })),
        { onConflict: "user_id,product_id", ignoreDuplicates: true },
      );
  }
  const { data } = await supabase
    .from("wishlist_items")
    .select("product_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  const saved = (data ?? []).map((r: { product_id: string }) => r.product_id);
  useWishlistStore.getState().attachAccount(userId, [...new Set([...guestIds, ...saved])]);
}

/**
 * Mirrors the Supabase session into the client stores (profile, addresses, wishlist). Mounted once in
 * the root layout; renders nothing. Display only: the server and RLS make every access decision.
 */
export function SupabaseAuthSync() {
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let loadedFor: string | null = null;
    // The account load in progress (or finished) for `loadedFor`. SIGNED_IN and INITIAL_SESSION often
    // fire together on page load; the second call must wait for the first load instead of returning
    // at once, or the session is marked checked while the user is still null and the account guard
    // bounces a freshly signed-in user back to /hyr.
    let pending: Promise<void> | null = null;

    const apply = (user: User | null, reload: boolean): Promise<void> => {
      const store = useAuthStore.getState();
      if (!user) {
        if (loadedFor || store.user) {
          store.clearAccount();
          useWishlistStore.getState().detachAccount();
        }
        loadedFor = null;
        pending = null;
        return Promise.resolve();
      }
      if (loadedFor === user.id && !reload && pending) return pending;
      const firstLoad = loadedFor !== user.id;
      loadedFor = user.id;
      pending = (async () => {
        await loadAccount(supabase, user);
        if (firstLoad) await mergeWishlist(supabase, user.id);
      })();
      return pending;
    };

    // INITIAL_SESSION on subscribe, then SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED / USER_UPDATED.
    // Supabase advises against awaiting other Supabase calls inside this callback, so defer them.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user ?? null;
      // A newly signed-in user: report "loading" (not "logged out") until the account is loaded,
      // so client guards don't bounce to /hyr in between. Done synchronously, before any navigation.
      if (user && user.id !== loadedFor) useAuthStore.setState({ sessionChecked: false });
      setTimeout(() => {
        void apply(user, event === "USER_UPDATED").finally(() => useAuthStore.getState().markSessionChecked());
      }, 0);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return null;
}
