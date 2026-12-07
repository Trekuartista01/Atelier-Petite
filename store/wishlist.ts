"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

/*
 * Wishlist of product ids.
 *  - Guest: kept in this browser (localStorage), survives refresh.
 *  - Signed in: the account's wishlist_items rows (RLS: own rows only). On login, SupabaseAuthSync
 *    merges the guest list into the account and switches to account mode; on logout the list empties.
 */
interface WishlistState {
  productIds: string[];
  /** Set while signed in: changes are written to wishlist_items. */
  userId: string | null;
  /** Guest wishlist drawer (opens like the cart). Not persisted. */
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  /** Drops ids the catalogue doesn't know from the list in this browser only (never deletes account rows). */
  pruneLocal: (knownIds: Set<string>) => void;
  toggle: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
  attachAccount: (userId: string, productIds: string[]) => void;
  detachAccount: () => void;
}

function writeAccount(userId: string, productId: string, add: boolean) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return Promise.resolve(true);
  const query = add
    ? supabase.from("wishlist_items").upsert({ user_id: userId, product_id: productId }, { onConflict: "user_id,product_id", ignoreDuplicates: true })
    : supabase.from("wishlist_items").delete().eq("user_id", userId).eq("product_id", productId);
  return Promise.resolve(query).then(({ error }) => !error);
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      userId: null,
      isOpen: false,
      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),
      pruneLocal: (knownIds) => {
        const kept = get().productIds.filter((id) => knownIds.has(id));
        if (kept.length !== get().productIds.length) set({ productIds: kept });
      },
      toggle: (productId) => {
        const had = get().productIds.includes(productId);
        set((s) => ({ productIds: had ? s.productIds.filter((id) => id !== productId) : [productId, ...s.productIds] }));
        const userId = get().userId;
        // Guests: show the drawer after saving, the same way the cart opens after "Shto në shportë".
        if (!userId) {
          if (!had) set({ isOpen: true });
          return;
        }
        void writeAccount(userId, productId, !had).then((ok) => {
          // Put it back the way it was if the database refused.
          if (!ok && get().userId === userId) {
            set((s) => ({ productIds: had ? [productId, ...s.productIds] : s.productIds.filter((id) => id !== productId) }));
          }
        });
      },
      remove: (productId) => {
        if (get().productIds.includes(productId)) get().toggle(productId);
      },
      clear: () => {
        const { userId, productIds } = get();
        set({ productIds: [] });
        if (userId) productIds.forEach((id) => void writeAccount(userId, id, false));
      },
      attachAccount: (userId, productIds) => set({ userId, productIds }),
      detachAccount: () => set({ userId: null, productIds: [] }),
    }),
    {
      name: "ap-wishlist",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      // Only the guest list is stored in the browser; the account's list lives in Supabase.
      partialize: (s) => ({ productIds: s.userId ? [] : s.productIds }),
      migrate: (persisted) => ({ productIds: (persisted as { productIds?: string[] })?.productIds ?? [] }),
    },
  ),
);
