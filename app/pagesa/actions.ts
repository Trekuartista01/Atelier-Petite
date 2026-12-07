"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/server/rate-limit";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "@/lib/account/mappers";
import { checkoutContactSchema } from "@/lib/validation/checkout";
import type { Order } from "@/types/shop";

/*
 * Places the order in the shared Supabase orders table.
 *
 * Launch: cash on delivery only. settings.card_payments_enabled (false) switches card on later; this
 * action checks it first for a clear error, and place_order() enforces it in the database regardless.
 *
 * place_order() (supabase/migrations/…_init.sql) is the only way an order is created: it runs as
 * the signed-in user, re-reads prices, the shipping fee and stock from the database (never from
 * the browser), reserves the stock and snapshots the address. The order row therefore already
 * carries everything her shop needs: user_id, contact e-mail/phone, address, items, totals.
 *
 * Card payment handoff (off at launch: leave ZANA_SHOP_ORDER_URL empty). ZANA_SHOP_ORDER_URL, e.g.
 *   https://zana-shop.example/porosia/{order_id}       ← placeholders replaced
 *   https://zana-shop.example/checkout                 ← ?order_id=…&order_number=… appended
 * Her shop must load the order from the database by id and never trust the URL for amounts.
 * Without ZANA_SHOP_ORDER_URL, and always for cash on delivery, the customer lands on this site's
 * /pagesa/sukses instead.
 */

const placeOrderSchema = z.object({
  items: z
    .array(z.object({ variantId: z.uuid(), quantity: z.number().int().min(1).max(10) }))
    .min(1)
    .max(50),
  addressId: z.uuid(),
  paymentMethod: z.enum(["kartele", "apple_pay", "para_ne_dore"]),
  contact: checkoutContactSchema,
});

export type PlaceOrderInput = z.input<typeof placeOrderSchema>;

export type PlaceOrderError = "invalid" | "out_of_stock" | "unavailable" | "payment_disabled" | "address" | "too_many" | "generic";

export type PlaceOrderResult =
  | { ok: true; order: Order; redirectUrl: string | null }
  | { ok: false; error: PlaceOrderError };

/** Postgres exceptions raised by place_order() → a code the checkout can explain. */
function mapError(message: string): PlaceOrderError {
  if (message.startsWith("out_of_stock")) return "out_of_stock";
  if (message.includes("payment_method_disabled") || message.includes("apple_pay_disabled")) return "payment_disabled";
  if (message.includes("unknown_or_unpublished_item")) return "unavailable";
  if (message.includes("address_not_found")) return "address";
  if (message.includes("empty_cart") || message.includes("invalid_quantity") || message.includes("duplicate_items")) return "invalid";
  return "generic";
}

function handoffUrl(order: Order): string | null {
  const template = process.env.ZANA_SHOP_ORDER_URL;
  // Only card payments are taken on her checkout; cash on delivery needs nothing more from the customer.
  if (!template || order.paymentMethod === "para_ne_dore") return null;
  const filled = template
    .replaceAll("{order_id}", encodeURIComponent(order.id))
    .replaceAll("{order_number}", encodeURIComponent(order.orderNumber));
  if (filled !== template) return filled;
  const url = new URL(template);
  url.searchParams.set("order_id", order.id);
  url.searchParams.set("order_number", order.orderNumber);
  return url.toString();
}

export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const user = await requireUser();
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  if (!(await rateLimit("placeOrder", user.id))) return { ok: false, error: "too_many" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, error: "generic" };

  // Cash on delivery only while card payments are off (the database setting decides, not the browser).
  if (parsed.data.paymentMethod !== "para_ne_dore") {
    const { data: settings } = await supabase.from("settings").select("card_payments_enabled").maybeSingle<{ card_payments_enabled: boolean }>();
    if (settings?.card_payments_enabled !== true) return { ok: false, error: "payment_disabled" };
  }

  // The same size twice in the cart becomes one line (place_order rejects duplicates).
  const merged = new Map<string, number>();
  for (const i of parsed.data.items) merged.set(i.variantId, Math.min(10, (merged.get(i.variantId) ?? 0) + i.quantity));

  const { data: placed, error } = await supabase
    .rpc("place_order", {
      p_items: [...merged].map(([variant_id, quantity]) => ({ variant_id, quantity })),
      p_address_id: parsed.data.addressId,
      p_payment_method: parsed.data.paymentMethod,
      p_contact_email: parsed.data.contact.email,
      p_contact_phone: parsed.data.contact.phone,
    })
    .single<{ id: string }>();
  if (error || !placed) return { ok: false, error: error ? mapError(error.message) : "generic" };

  // Re-read with the lines and status history (RLS: the user's own order).
  const { data: row, error: readError } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("id", placed.id)
    .single<OrderRow>();
  if (readError || !row) return { ok: false, error: "generic" };

  const order = toOrder(row);
  return { ok: true, order, redirectUrl: handoffUrl(order) };
}
