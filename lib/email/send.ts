import "server-only";
import type { EmailOrder } from "@/lib/email/order-emails";

/* Shared by the order webhooks (app/api/webhooks/order-created and order-status). */

/** The columns of public.orders the emails need. */
export interface EmailOrderRow {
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
  tracking_number: string | null;
}

export interface EmailItemRow {
  product_name: string;
  size_label: string;
  quantity: number;
  unit_price: number;
}

export const EMAIL_ITEM_COLUMNS = "product_name, size_label, quantity, unit_price";

export const toEmailOrder = (order: EmailOrderRow, items: EmailItemRow[]): EmailOrder => ({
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
  trackingNumber: order.tracking_number,
  items: items.map((i) => ({ name: i.product_name, size: i.size_label, quantity: i.quantity, unitPrice: i.unit_price })),
});

/** Sends through Resend (RESEND_API_KEY, EMAIL_FROM). Throws when Resend doesn't accept the email. */
export async function sendEmail(to: string, email: { subject: string; html: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject: email.subject, html: email.html }),
  });
  if (!res.ok) throw new Error(`email_failed:${res.status}`);
}
