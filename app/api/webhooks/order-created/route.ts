import { adminNewOrderEmail, customerConfirmationEmail, type EmailOrder } from "@/lib/email/order-emails";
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

interface OrderRow {
  id: string;
  order_number: string;
  payment_method: EmailOrder["paymentMethod"];
  payment_status: EmailOrder["paymentStatus"];
  subtotal: number;
  shipping_fee: number;
  total: number;
  shipping_full_name: string;
  shipping_phone: string;
  shipping_city: string;
  shipping_street: string;
  shipping_postal_code: string | null;
  shipping_notes: string | null;
  contact_email: string;
}

async function sendEmail(to: string, email: { subject: string; html: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject: email.subject, html: email.html }),
  });
  if (!res.ok) throw new Error(`email_failed:${res.status}`);
}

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

  const payload = (await request.json().catch(() => null)) as { type?: string; table?: string; record?: OrderRow } | null;
  const order = payload?.record;
  if (payload?.type !== "INSERT" || payload.table !== "orders" || !order?.id) {
    return Response.json({ ignored: true });
  }

  // Service role (lib/server/supabase-admin.ts): bypasses RLS to read the lines of any order.
  const { data: items, error } = await supabase
    .from("order_items")
    .select("product_name, size_label, quantity, unit_price")
    .eq("order_id", order.id);
  if (error) return Response.json({ error: "items_unavailable" }, { status: 500 });

  const emailOrder: EmailOrder = {
    id: order.id,
    orderNumber: order.order_number,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    subtotal: order.subtotal,
    shippingFee: order.shipping_fee,
    total: order.total,
    fullName: order.shipping_full_name,
    phone: order.shipping_phone,
    city: order.shipping_city,
    street: order.shipping_street,
    postalCode: order.shipping_postal_code,
    notes: order.shipping_notes,
    contactEmail: order.contact_email,
    items: (items ?? []).map((i) => ({ name: i.product_name, size: i.size_label, quantity: i.quantity, unitPrice: i.unit_price })),
  };

  // The admin alert matters most; a customer-email failure must not hide it (and vice versa).
  const results = await Promise.allSettled([
    sendEmail(adminEmail, adminNewOrderEmail(emailOrder)),
    sendEmail(order.contact_email, customerConfirmationEmail(emailOrder)),
  ]);
  const failed = results.filter((r) => r.status === "rejected").length;
  // Non-2xx makes Supabase retry the webhook.
  return Response.json({ sent: results.length - failed, failed }, { status: failed ? 502 : 200 });
}
