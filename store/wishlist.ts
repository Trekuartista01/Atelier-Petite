"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Wishlist of product ids. Milestone 2: sync to a Supabase table for logged-in users. */
interface WishlistState {
  productIds: string[];
  toggle: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      productIds: [],
      toggle: (productId) =>
        set((state) => ({
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter((id) => id !== productId)
            : [productId, ...state.productIds],
        })),
      remove: (productId) => set((state) => ({ productIds: state.productIds.filter((id) => id !== productId) })),
      clear: () => set({ productIds: [] }),
    }),
    { name: "ap-wishlist", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);
