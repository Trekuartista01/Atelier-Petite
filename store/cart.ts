"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { shopConfig } from "@/lib/config";
import type { CartItem } from "@/types/shop";

/*
 * Client cart. Milestone 2: the other developer's cart/checkout logic plugs in here;
 * components only use the actions/selectors below.
 */

interface CartState {
  items: CartItem[];
  /** Cart drawer visibility (not persisted). */
  isOpen: boolean;
  /** Adds (or merges) a line. Returns the quantity actually added (0 if the line is already at its max). */
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => number;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  /** Applies the catalogue's current price and stock (CartSync). Missing or sold-out lines are removed. */
  reconcile: (lines: { variantId: string; unitPrice: number; stock: number; name: string; slug: string; image: string }[]) => void;
  openCart: () => void;
  closeCart: () => void;
}

const lineMax = (maxQuantity: number) => Math.max(0, Math.min(shopConfig.maxQuantityPerLine, maxQuantity));
const clamp = (q: number, max: number) => Math.max(1, Math.min(max, Math.floor(q)));

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (item, quantity = 1) => {
        const max = lineMax(item.maxQuantity);
        const existing = get().items.find((i) => i.variantId === item.variantId);
        const current = existing?.quantity ?? 0;
        const addable = Math.max(0, Math.min(quantity, max - current));
        if (addable === 0) return 0;

        set((state) => ({
          items: existing
            ? state.items.map((i) =>
                i.variantId === item.variantId
                  ? // Refresh the snapshot (price/stock may have changed) and add.
                    { ...i, ...item, maxQuantity: max, quantity: current + addable }
                  : i,
              )
            : [...state.items, { ...item, maxQuantity: max, quantity: addable }],
        }));
        return addable;
      },
      removeItem: (variantId) => set((state) => ({ items: state.items.filter((i) => i.variantId !== variantId) })),
      setQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items.map((i) => (i.variantId === variantId ? { ...i, quantity: clamp(quantity, i.maxQuantity) } : i)),
        })),
      clear: () => set({ items: [] }),
      reconcile: (lines) => {
        const byId = new Map(lines.map((l) => [l.variantId, l]));
        set((state) => ({
          items: state.items.flatMap((i) => {
            const line = byId.get(i.variantId);
            const max = line ? lineMax(line.stock) : 0;
            if (!line || max === 0) return [];
            return [{ ...i, unitPrice: line.unitPrice, name: line.name, slug: line.slug, image: line.image || i.image, maxQuantity: max, quantity: Math.min(i.quantity, max) }];
          }),
        }));
      },
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "ap-cart",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      // v1 lines had no maxQuantity: fall back to the per-line cap.
      migrate: (persisted, version) => {
        const state = persisted as { items?: CartItem[] };
        if (version < 2) {
          state.items = (state.items ?? []).map((i) => ({ ...i, maxQuantity: i.maxQuantity ?? shopConfig.maxQuantityPerLine }));
        }
        return state as CartState;
      },
    },
  ),
);

/* Selectors */
export const selectCartCount = (s: CartState) => s.items.reduce((n, i) => n + i.quantity, 0);
export const selectCartSubtotal = (s: CartState) => s.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
export const selectLineQuantity = (variantId: string | null) => (s: CartState) =>
  variantId ? (s.items.find((i) => i.variantId === variantId)?.quantity ?? 0) : 0;
