import "server-only";
import { requireUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ORDER_COLUMNS, isUuid, toOrder, type OrderRow } from "./mappers";
import type { Order } from "@/types/shop";

/*
 * The signed-in user's orders, read with their own session (RLS: user_id = auth.uid()).
 * Each getter resolves the user itself, so a caller can't ask for someone else's orders.
 * Never cached: they depend on the request's cookies.
 */

export async function getMyOrders(): Promise<Order[]> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .returns<OrderRow[]>();
  if (error) throw new Error("orders_unavailable");
  return data.map(toOrder);
}

/** One of the user's orders, or null (not theirs, unknown or malformed id: the caller shows a 404 either way). */
export async function getMyOrder(orderId: string): Promise<Order | null> {
  const user = await requireUser();
  if (!isUuid(orderId)) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle<OrderRow>();
  if (error || !data) return null;
  return toOrder(data);
}
