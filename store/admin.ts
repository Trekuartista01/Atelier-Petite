"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { shopConfig } from "@/lib/config";
import { getAdminSeed } from "@/lib/data/admin-seed";
import type {
  AdminNotification,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  Review,
  ReviewStatus,
  ShopSettings,
} from "@/types/shop";

/*
 * MILESTONE 1 ONLY: a stand-in backend for the admin CMS, kept in this browser's localStorage and
 * seeded from lib/mock. Orders placed at checkout and reviews written on product pages are pushed
 * here too, so the whole flow can be demoed (order → notification → ship → confirm cash payment).
 *
 * Milestone 2: every action below becomes a Server Action / Supabase mutation (see
 * supabase/migrations), the notification feed is filled by database triggers and pushed live
 * with Realtime, and the storefront reads the same tables. Keep the action names.
 */

interface AdminState {
  products: Product[];
  orders: Order[];
  reviews: Review[];
  notifications: AdminNotification[];
  settings: ShopSettings;

  /* Catalogue */
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  setStock: (productId: string, variantId: string, stock: number) => void;

  /* Orders */
  addOrder: (order: Order) => void;
  setOrderStatus: (orderId: string, status: OrderStatus) => void;
  setPaymentStatus: (orderId: string, status: PaymentStatus) => void;
  setTrackingNumber: (orderId: string, trackingNumber: string) => void;

  /* Reviews */
  addReview: (review: Review) => void;
  setReviewStatus: (reviewId: string, status: ReviewStatus) => void;
  setReviewReply: (reviewId: string, reply: string) => void;

  /* Notifications */
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  saveSettings: (settings: ShopSettings) => void;
  /** Dev aid: back to the seed data. */
  resetDemo: () => void;
}

const now = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Date.now()}`;

function notify(n: Omit<AdminNotification, "id" | "read" | "createdAt">): AdminNotification {
  return { ...n, id: uid("ntf"), read: false, createdAt: now() };
}

function lowStockNotifications(product: Product, before?: Product): AdminNotification[] {
  return product.variants
    .filter((v) => {
      const prev = before?.variants.find((b) => b.id === v.id)?.stock ?? Infinity;
      return v.stock <= shopConfig.lowStockThreshold && prev > shopConfig.lowStockThreshold;
    })
    .map((v) =>
      notify({
        type: "stok_i_ulet",
        title: `Stok i ulët: ${product.name}`,
        body: v.stock === 0 ? `Madhësia ${v.sizeLabel} ka mbaruar.` : `Madhësia ${v.sizeLabel}: ${v.stock} copë të mbetura.`,
        href: `/admin/produktet/${product.id}`,
      }),
    );
}

const seed = () => ({
  ...getAdminSeed(),
  notifications: [
    notify({ type: "porosi_e_re", title: "Porosi e re AP-10262", body: "Arta Krasniqi · 77,90 € · Kartelë (e paguar)", href: "/admin/porosite/ord-3" }),
    notify({ type: "vleresim_i_ri", title: "Vlerësim i ri për miratim", body: "Dona M. · 5★ · Komplet bluzë kareto me fund tyli", href: "/admin/vleresimet" }),
  ],
});

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      ...seed(),

      saveProduct: (product) => {
        const before = get().products.find((p) => p.id === product.id);
        set((s) => ({
          products: before ? s.products.map((p) => (p.id === product.id ? product : p)) : [product, ...s.products],
          notifications: [...lowStockNotifications(product, before), ...s.notifications],
        }));
      },
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
      setStock: (productId, variantId, stock) => {
        const before = get().products.find((p) => p.id === productId);
        if (!before) return;
        const after = { ...before, variants: before.variants.map((v) => (v.id === variantId ? { ...v, stock: Math.max(0, Math.floor(stock)) } : v)) };
        set((s) => ({
          products: s.products.map((p) => (p.id === productId ? after : p)),
          notifications: [...lowStockNotifications(after, before), ...s.notifications],
        }));
      },

      addOrder: (order) => {
        // Stock is reserved when the order is placed (Milestone 2: inside the place_order() SQL function).
        const products = get().products.map((p) => ({
          ...p,
          variants: p.variants.map((v) => {
            const line = order.items.find((i) => i.variantId === v.id);
            return line ? { ...v, stock: Math.max(0, v.stock - line.quantity) } : v;
          }),
        }));
        const total = (order.total / 100).toFixed(2).replace(".", ",");
        const pay = order.paymentMethod === "para_ne_dore" ? "Para në dorë" : order.paymentMethod === "apple_pay" ? "Apple Pay" : "Kartelë";
        set((s) => ({
          products,
          orders: [order, ...s.orders.filter((o) => o.id !== order.id)],
          notifications: [
            notify({
              type: "porosi_e_re",
              title: `Porosi e re ${order.orderNumber}`,
              body: `${order.shippingAddress.fullName} · ${total} € · ${pay}${order.paymentStatus === "e_paguar" ? " (e paguar)" : ""}`,
              href: `/admin/porosite/${order.id}`,
            }),
            ...products.flatMap((p) => lowStockNotifications(p, s.products.find((b) => b.id === p.id))),
            ...s.notifications,
          ],
        }));
      },
      setOrderStatus: (orderId, status) =>
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId || o.status === status) return o;
            // Cancelling puts the reserved stock back (Milestone 2: SQL trigger).
            return { ...o, status, statusHistory: [...o.statusHistory, { status, at: now() }] };
          }),
          products:
            status === "e_anuluar"
              ? (() => {
                  const order = s.orders.find((o) => o.id === orderId);
                  if (!order || order.status === "e_anuluar") return s.products;
                  return s.products.map((p) => ({
                    ...p,
                    variants: p.variants.map((v) => {
                      const line = order.items.find((i) => i.variantId === v.id);
                      return line ? { ...v, stock: v.stock + line.quantity } : v;
                    }),
                  }));
                })()
              : s.products,
        })),
      setPaymentStatus: (orderId, status) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, paymentStatus: status, paidAt: status === "e_paguar" ? (o.paidAt ?? now()) : o.paidAt } : o)),
        })),
      setTrackingNumber: (orderId, trackingNumber) =>
        set((s) => ({ orders: s.orders.map((o) => (o.id === orderId ? { ...o, trackingNumber: trackingNumber.trim() || undefined } : o)) })),

      addReview: (review) => {
        const product = get().products.find((p) => p.id === review.productId);
        set((s) => ({
          reviews: [review, ...s.reviews],
          notifications: [
            notify({
              type: "vleresim_i_ri",
              title: "Vlerësim i ri për miratim",
              body: `${review.authorName} · ${review.rating}★ · ${product?.name ?? ""}`,
              href: "/admin/vleresimet",
            }),
            ...s.notifications,
          ],
        }));
      },
      setReviewStatus: (reviewId, status) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, status } : r)) })),
      setReviewReply: (reviewId, reply) =>
        set((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, reply: reply.trim() || undefined } : r)) })),

      markNotificationRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      markAllNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

      saveSettings: (settings) => set({ settings }),
      resetDemo: () => set(seed()),
    }),
    {
      name: "ap-admin-db",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ products: s.products, orders: s.orders, reviews: s.reviews, notifications: s.notifications, settings: s.settings }),
    },
  ),
);

/* Selectors / helpers */
export const unreadCount = (s: AdminState) => s.notifications.filter((n) => !n.read).length;

export function totalStock(p: Pick<Product, "variants">) {
  return p.variants.reduce((n, v) => n + v.stock, 0);
}

export function hasLowStock(p: Pick<Product, "variants">) {
  return p.variants.some((v) => v.stock <= shopConfig.lowStockThreshold);
}

