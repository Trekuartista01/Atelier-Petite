"use client";

import { create } from "zustand";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  updateAddressAction,
  updateProfileAction,
} from "@/app/llogaria/actions";
import type { AddressInput } from "@/lib/validation/address";
import type { Address, UserProfile } from "@/types/shop";
import { useWishlistStore } from "./wishlist";

/*
 * Client cache of the signed-in account, filled from Supabase by SupabaseAuthSync. Nothing here is
 * persisted to localStorage and nothing here grants access: the server checks the session
 * (lib/auth/server.ts) and RLS checks every row. Writes go through Server Functions (app/llogaria/actions.ts).
 */

interface AuthState {
  user: UserProfile | null;
  addresses: Address[];
  /** False until the Supabase session has been checked, so guards don't redirect while it loads. */
  sessionChecked: boolean;
  setAccount: (user: UserProfile, addresses: Address[]) => void;
  setUser: (user: UserProfile) => void;
  clearAccount: () => void;
  markSessionChecked: () => void;
  /** Ends the Supabase session and clears the local caches. Call router.refresh() afterwards. */
  signOut: () => Promise<void>;
  /** Saves name / phone. Throws on failure. */
  updateProfile: (patch: Pick<UserProfile, "firstName" | "lastName"> & { phone: string }) => Promise<void>;
  /** The methods below throw on failure; callers show a generic error. */
  addAddress: (address: AddressInput) => Promise<Address>;
  updateAddress: (id: string, address: AddressInput) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
}

const fail = () => {
  throw new Error("account_action_failed");
};

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  addresses: [],
  sessionChecked: !isSupabaseConfigured,
  setAccount: (user, addresses) => set({ user, addresses }),
  setUser: (user) => set({ user }),
  clearAccount: () => set({ user: null, addresses: [] }),
  markSessionChecked: () => set({ sessionChecked: true }),
  signOut: async () => {
    await getSupabaseBrowserClient()?.auth.signOut();
    set({ user: null, addresses: [] });
    useWishlistStore.getState().detachAccount();
  },
  updateProfile: async (patch) => {
    const result = await updateProfileAction(patch);
    if (!result.ok) return fail();
    set({ user: result.data });
  },
  addAddress: async (address) => {
    const result = await createAddressAction(address);
    if (!result.ok) return fail();
    set({ addresses: result.data.addresses });
    return result.data.address;
  },
  updateAddress: async (id, address) => {
    const result = await updateAddressAction(id, address);
    if (!result.ok) return fail();
    set({ addresses: result.data });
  },
  removeAddress: async (id) => {
    const result = await deleteAddressAction(id);
    if (!result.ok) return fail();
    set({ addresses: result.data });
  },
  setDefaultAddress: async (id) => {
    const result = await setDefaultAddressAction(id);
    if (!result.ok) return fail();
    set({ addresses: result.data });
  },
}));
