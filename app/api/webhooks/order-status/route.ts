import { isStatusWithEmail, orderStatusEmail } from "@/lib/email/order-emails";
import { EMAIL_ITEM_COLUMNS, sendEmail, toEmailOrder, type EmailItemRow, type EmailOrderRow } from "@/lib/email/send";
import { createSupabaseAdminClient } from "@/lib/server/supabase-admin";
import { secretMatches } from "@/lib/server/secret";
import { rateLimit } from "@/lib/server/rate-limit";
import type { OrderStatus } from "@/types/shop";

/*
 * Order status emails to the customer (guests and account holders): on its way, delivered, cancelled.
 * The confirmation is sent by ../order-created; "ne_pergatitje" sends nothing on purpose.
 *
 * Supabase → Database → Webhooks → "order-status": table public.orders, event UPDATE,
 * POST to https://<domain>/api/webhooks/order-status with header
 *   x-webhook-secret: <ORDER_WEBHOOK_SECRET>
 * It fires on every change to an order; everything except a new status is ignored.
 *
 * Env (server-only): ORDER_WEBHOOK_SECRET, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, EMAIL_FROM.
 */

interface StatusPayload {
  type?: string;
  table?: string;
  record?: { id?: string; status?: OrderStatus };
  old_record?: { status?: OrderStatus };
}

const UNIQUE_VIOLATION = "23505";

export async function POST(request: Request) {
  const secret = process.env.ORDER_WEBHOOK_SECRET;
  const supabase = createSupabaseAdminClient();
  if (!secret || !supabase || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  if (!secretMatches(request.headers.get("x-webhook-secret"), secret)) {
    // Only wrong guesses are counted, so the real webhook is never slowed down.
    if (!(await rateLimit("badSecret"))) return Response.json({ error: "rate_limited" }, { status: 429 });
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const payload = (await request.json().catch(() => null)) as StatusPayload | null;
  const id = payload?.record?.id;
  const status = payload?.record?.status;
  if (payload?.type !== "UPDATE" || payload.table !== "orders" || !id || !status) return Response.json({ ignored: true });
  if (status === payload.old_record?.status || !isStatusWithEmail(status)) return Response.json({ ignored: true });

  // Read the order as it is now: if the status has already moved on, this email would be out of date.
  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `id, order_number, status, payment_method, payment_status, subtotal, shipping_fee, total, tracking_number, contact_email,
      shipping_full_name, shipping_phone, shipping_city, shipping_street, shipping_postal_code, shipping_notes,
      order_items (${EMAIL_ITEM_COLUMNS})`,
    )
    .eq("id", id)
    .maybeSingle<EmailOrderRow & { status: OrderStatus; order_items: EmailItemRow[] | null }>();
  if (error) {
    console.error("order-status email: order unavailable", id, error.message);
    return Response.json({ error: "order_unavailable" }, { status: 500 });
  }
  if (!order || order.status !== status) return Response.json({ ignored: true });

  // Claim this email first: the primary key lets only one request through per order and status.
  const { error: claimError } = await supabase.from("order_status_emails").insert({ order_id: id, status });
  if (claimError?.code === UNIQUE_VIOLATION) return Response.json({ ignored: true, reason: "already_sent" });
  if (claimError) {
    console.error("order-status email: claim failed", id, claimError.message);
    return Response.json({ error: "claim_failed" }, { status: 500 });
  }

  try {
    await sendEmail(order.contact_email, orderStatusEmail(status, toEmailOrder(order, order.order_items ?? [])));
  } catch (sendError) {
    // Supabase doesn't retry webhooks. Releasing the claim lets the email go out if the status is set again.
    await supabase.from("order_status_emails").delete().eq("order_id", id).eq("status", status);
    console.error("order-status email: not sent", id, status, sendError instanceof Error ? sendError.message : sendError);
    return Response.json({ error: "email_failed" }, { status: 502 });
  }
  return Response.json({ sent: status });
}
