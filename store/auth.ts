"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Address, UserProfile } from "@/types/shop";

/*
 * Client auth state. Google sign-in is REAL (Supabase Auth, synced in by SupabaseAuthSync);
 * email/password login and registration are still Milestone 1 mocks. The address book lives here
 * (localStorage) until Milestone 2 adds an addresses table. Keep the action names so components don't change.
 */

export interface DemoAccount {
  user: UserProfile;
  addresses: Address[];
}

interface AuthState {
  user: UserProfile | null;
  addresses: Address[];
  /**
   * False until the Supabase session (Google sign-in) has been checked, so guards don't
   * redirect a Google user to /hyr while it loads. Not persisted.
   */
  sessionChecked: boolean;
  signIn: (account: DemoAccount) => void;
  /** Sign in a Supabase (Google) user. Keeps the address book and local profile edits if it is the same user. */
  syncExternalUser: (user: UserProfile) => void;
  /** Supabase reported no session: drop a previously synced Google user (mock users are left alone). */
  clearExternalUser: (userId: string) => void;
  markSessionChecked: () => void;
  /** Creates a new (mock) account and signs it in. */
  signUp: (profile: Pick<UserProfile, "email" | "firstName" | "lastName" | "phone">) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "firstName" | "lastName" | "email" | "phone">>) => void;
  deleteAccount: () => void;
  addAddress: (address: Omit<Address, "id" | "userId">) => Address;
  updateAddress: (id: string, patch: Partial<Omit<Address, "id" | "userId">>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `addr-${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Ends the Supabase session (no-op when Supabase isn't configured or nobody is signed in with Google). */
async function supabaseSignOut() {
  await getSupabaseBrowserClient()?.auth.signOut();
}

/** Exactly one default when any addresses exist. */
function normaliseDefault(list: Address[], preferredId?: string): Address[] {
  if (list.length === 0) return list;
  const target = preferredId ?? list.find((a) => a.isDefault)?.id ?? list[0].id;
  return list.map((a) => ({ ...a, isDefault: a.id === target }));
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      addresses: [],
      sessionChecked: !isSupabaseConfigured,
      signIn: ({ user, addresses }) => set({ user, addresses: normaliseDefault(addresses) }),
      syncExternalUser: (user) => {
        if (get().user?.id === user.id) return;
        set({ user, addresses: [] });
      },
      clearExternalUser: (userId) => {
        if (get().user?.id === userId) set({ user: null, addresses: [] });
      },
      markSessionChecked: () => set({ sessionChecked: true }),
      signUp: (profile) =>
        set({ user: { ...profile, id: `user-${newId()}`, createdAt: new Date().toISOString() }, addresses: [] }),
      signOut: () => {
        void supabaseSignOut();
        set({ user: null, addresses: [] });
      },
      updateProfile: (patch) => set((s) => (s.user ? { user: { ...s.user, ...patch } } : s)),
      // Milestone 2: also delete the Supabase user server-side. For now this ends the session.
      deleteAccount: () => {
        void supabaseSignOut();
        set({ user: null, addresses: [] });
      },
      addAddress: (input) => {
        const user = get().user;
        const address: Address = { ...input, id: newId(), userId: user?.id ?? "guest" };
        set((s) => ({
          addresses: normaliseDefault([...s.addresses, address], input.isDefault || s.addresses.length === 0 ? address.id : undefined),
        }));
        return address;
      },
      updateAddress: (id, patch) =>
        set((s) => ({
          addresses: normaliseDefault(
            s.addresses.map((a) => (a.id === id ? { ...a, ...patch } : a)),
            patch.isDefault ? id : undefined,
          ),
        })),
      removeAddress: (id) => set((s) => ({ addresses: normaliseDefault(s.addresses.filter((a) => a.id !== id)) })),
      setDefaultAddress: (id) => set((s) => ({ addresses: normaliseDefault(s.addresses, id) })),
    }),
    {
      name: "ap-auth",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user, addresses: s.addresses }),
    },
  ),
);
