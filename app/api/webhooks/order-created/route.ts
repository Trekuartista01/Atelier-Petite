import { adminNewOrderEmail, customerConfirmationEmail } from "@/lib/email/order-emails";
import { EMAIL_ITEM_COLUMNS, sendEmail, toEmailOrder, type EmailItemRow, type EmailOrderRow } from "@/lib/email/send";
import { createSupabaseAdminClient } from "@/lib/server/supabase-admin";
import { secretMatches } from "@/lib/server/secret";
import { rateLimit } from "@/lib/server/rate-limit";

/*
 * New-order emails (Milestone 2).
 *
 * Supabase → Database → Webhooks → "order-created": table public.orders, event INSERT,
 * POST to https://<domain>/api/webhooks/order-created with header
 *   x-webhook-secret: <ORDER_WEBHOOK_SECRET>
 * The webhook fires after the place_order() transaction commits, so the order lines exist.
 *
 * Sends: (1) "Porosi e re" to ADMIN_NOTIFY_EMAIL, (2) confirmation to the customer.
 * The admin dashboard notification itself comes from the orders_after_insert trigger (no email needed).
 * Env (server-only): ORDER_WEBHOOK_SECRET, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, EMAIL_FROM, ADMIN_NOTIFY_EMAIL.
 */

export async function POST(request: Request) {
  const secret = process.env.ORDER_WEBHOOK_SECRET;
  const supabase = createSupabaseAdminClient();
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL;
  if (!secret || !supabase || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !adminEmail) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  if (!secretMatches(request.headers.get("x-webhook-secret"), secret)) {
    // Only wrong guesses are counted, so the real webhook is never slowed down.
    if (!(await rateLimit("badSecret"))) return Response.json({ error: "rate_limited" }, { status: 429 });
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const payload = (await request.json().catch(() => null)) as { type?: string; table?: string; record?: EmailOrderRow } | null;
  const order = payload?.record;
  if (payload?.type !== "INSERT" || payload.table !== "orders" || !order?.id) {
    return Response.json({ ignored: true });
  }

  // Service role (lib/server/supabase-admin.ts): bypasses RLS to read the lines of any order.
  const { data: items, error } = await supabase
    .from("order_items")
    .select(EMAIL_ITEM_COLUMNS)
    .eq("order_id", order.id)
    .returns<EmailItemRow[]>();
  if (error) return Response.json({ error: "items_unavailable" }, { status: 500 });

  const emailOrder = toEmailOrder(order, items ?? []);

  // The admin alert matters most; a customer-email failure must not hide it (and vice versa).
  const results = await Promise.allSettled([
    sendEmail(adminEmail, adminNewOrderEmail(emailOrder)),
    sendEmail(order.contact_email, customerConfirmationEmail(emailOrder)),
  ]);
  const failed = results.filter((r) => r.status === "rejected").length;
  // Non-2xx makes Supabase retry the webhook.
  return Response.json({ sent: results.length - failed, failed }, { status: failed ? 502 : 200 });
}
