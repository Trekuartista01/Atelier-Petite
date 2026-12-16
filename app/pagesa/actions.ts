"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/server/rate-limit";
import { createSupabaseAdminClient } from "@/lib/server/supabase-admin";
import { shopConfig } from "@/lib/config";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "@/lib/account/mappers";
import { guestAddressSchema } from "@/lib/validation/address";
import { checkoutContactSchema } from "@/lib/validation/checkout";
import type { Order } from "@/types/shop";

/*
 * Places the order in the shared Supabase orders table.
 *
 * Launch: cash on delivery only. settings.card_payments_enabled (false) switches card on later; this
 * action checks it first for a clear error, and place_order() enforces it in the database regardless.
 *
 * place_order() (signed in) and place_guest_order() (no account: user_id null, cash on delivery only)
 * are the only ways an order is created. Both go through create_order()
 * (supabase/migrations/…_guest_orders.sql), which re-reads prices, the shipping fee and stock from the
 * database (never from the browser), reserves the stock and snapshots the address. The order row
 * therefore already carries everything her shop needs: contact e-mail/phone, address, items, totals.
 *
 * Card payment handoff (off at launch: leave ZANA_SHOP_ORDER_URL empty). ZANA_SHOP_ORDER_URL, e.g.
 *   https://zana-shop.example/porosia/{order_id}       ← placeholders replaced
 *   https://zana-shop.example/checkout                 ← ?order_id=…&order_number=… appended
 * Her shop must load the order from the database by id and never trust the URL for amounts.
 * Without ZANA_SHOP_ORDER_URL, and always for cash on delivery, the customer lands on this site's
 * /pagesa/sukses instead.
 */

const itemsSchema = z
  .array(z.object({ variantId: z.uuid(), quantity: z.number().int().min(1).max(10) }))
  .min(1)
  .max(50);

const placeOrderSchema = z.object({
  items: itemsSchema,
  addressId: z.uuid(),
  paymentMethod: z.enum(["kartele", "apple_pay", "para_ne_dore"]),
  contact: checkoutContactSchema,
});

export type PlaceOrderInput = z.input<typeof placeOrderSchema>;

const placeGuestOrderSchema = z.object({
  items: itemsSchema,
  address: guestAddressSchema,
  contact: checkoutContactSchema,
  /** Hidden field: people never see it, simple bots fill it in. */
  trap: z.string().max(500),
  /** Time since the checkout opened, measured in the browser. */
  elapsedMs: z.number().min(0),
});

/** Nobody types a contact, an address and passes five steps faster than this. */
const GUEST_MIN_MS = 4000;

export type PlaceGuestOrderInput = z.input<typeof placeGuestOrderSchema>;

export type PlaceOrderError =
  | "invalid"
  | "out_of_stock"
  | "unavailable"
  | "payment_disabled"
  | "address"
  | "too_many"
  | "guest_limit"
  | "generic";

export type PlaceOrderResult =
  | { ok: true; order: Order; redirectUrl: string | null }
  | { ok: false; error: PlaceOrderError };

/** Postgres exceptions raised by place_order() → a code the checkout can explain. */
function mapError(message: string): PlaceOrderError {
  if (message.startsWith("out_of_stock")) return "out_of_stock";
  if (message.includes("payment_method_disabled") || message.includes("apple_pay_disabled")) return "payment_disabled";
  if (message.includes("unknown_or_unpublished_item")) return "unavailable";
  if (message.includes("address_not_found") || message.includes("invalid_address")) return "address";
  if (message.includes("empty_cart") || message.includes("invalid_quantity") || message.includes("duplicate_items")) return "invalid";
  return "generic";
}

/** Cart lines → p_items. The same size twice in the cart becomes one line (create_order rejects duplicates). */
function toOrderItems(items: z.infer<typeof itemsSchema>) {
  const merged = new Map<string, number>();
  for (const i of items) merged.set(i.variantId, Math.min(10, (merged.get(i.variantId) ?? 0) + i.quantity));
  return [...merged].map(([variant_id, quantity]) => ({ variant_id, quantity }));
}

/** One key per phone number, however it was typed: +383 44…, 00383 44… and 044… are the same number. */
const phoneKey = (phone: string) => phone.replace(/[\s-]/g, "").replace(/^(\+383|00383|0)/, "");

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

  const { data: placed, error } = await supabase
    .rpc("place_order", {
      p_items: toOrderItems(parsed.data.items),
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

/**
 * An order without an account. Public by design, so everything is checked here before the service-role
 * call: input, rate limits (IP, then phone number), bot signals and the number of pieces. Prices, stock and shipping still come from
 * the database, exactly as for a signed-in order. Only the order just created is ever returned.
 */
export async function placeGuestOrderAction(input: PlaceGuestOrderInput): Promise<PlaceOrderResult> {
  const parsed = placeGuestOrderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { items, address, contact, trap, elapsedMs } = parsed.data;

  if (!(await rateLimit("guestOrder"))) return { ok: false, error: "too_many" };
  // Stops simple bots only: both values come from the browser. The error doesn't say what gave it away.
  if (trap || elapsedMs < GUEST_MIN_MS) {
    console.warn("guest order refused: looks automated");
    return { ok: false, error: "generic" };
  }
  if (items.reduce((n, i) => n + i.quantity, 0) > shopConfig.guestMaxPieces) return { ok: false, error: "guest_limit" };
  if (!(await rateLimit("guestOrderPhone", phoneKey(contact.phone)))) return { ok: false, error: "too_many" };

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    console.error("guest order: SUPABASE_SERVICE_ROLE_KEY missing");
    return { ok: false, error: "generic" };
  }

  const { data: placed, error } = await supabase
    .rpc("place_guest_order", {
      p_items: toOrderItems(items),
      p_full_name: address.fullName,
      p_phone: address.phone,
      p_city: address.city,
      p_street: address.street,
      p_postal_code: address.postalCode || null,
      p_notes: address.notes || null,
      p_contact_email: contact.email,
      p_contact_phone: contact.phone,
    })
    .single<{ id: string }>();
  if (error || !placed) return { ok: false, error: error ? mapError(error.message) : "generic" };

  const { data: row, error: readError } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("id", placed.id)
    .single<OrderRow>();
  if (readError || !row) return { ok: false, error: "generic" };

  // Cash on delivery: nothing to hand off.
  return { ok: true, order: toOrder(row), redirectUrl: null };
}
