import { sq } from "@/content/sq";
import { formatPrice } from "@/lib/format";
import { formatShipping } from "@/lib/cart";
import { absoluteUrl } from "@/lib/site";
import { shopConfig } from "@/lib/config";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/shop";

/*
 * Order emails (plain, inline-styled HTML so every mail client renders them).
 * All dynamic values are escaped. Sent by app/api/webhooks/order-created and order-status.
 * Colours are the brand tokens from globals.css written as hex: email clients don't support CSS variables.
 */

export interface EmailOrder {
  id: string;
  orderNumber: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shippingFee: number;
  total: number;
  fullName: string;
  phone: string;
  city: string;
  street: string;
  postalCode?: string | null;
  notes?: string | null;
  contactEmail: string;
  trackingNumber?: string | null;
  items: { name: string; size: string; quantity: number; unitPrice: number }[];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const wrap = (inner: string) => `<!doctype html><html lang="sq"><body style="margin:0;background:#fff5ee;font-family:Georgia,'Times New Roman',serif;color:#3b0710">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:20px;letter-spacing:4px;text-transform:uppercase;margin:0 0 24px">${esc(sq.site.name)}</p>
${inner}
<p style="font-size:12px;color:#a35d5b;margin-top:32px">${esc(sq.site.tagline)}</p>
</div></body></html>`;

function itemsTable(o: EmailOrder) {
  const rows = o.items
    .map(
      (i) => `<tr><td style="padding:6px 0;border-bottom:1px solid #f2d6d0">${esc(i.name)}<br><span style="font-size:12px;color:#a35d5b">${esc(i.size)} · ${i.quantity} copë</span></td>
<td style="padding:6px 0;border-bottom:1px solid #f2d6d0;text-align:right;white-space:nowrap">${formatPrice(i.unitPrice * i.quantity)}</td></tr>`,
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
<tr><td style="padding:6px 0">${esc(sq.cart.subtotal)}</td><td style="text-align:right">${formatPrice(o.subtotal)}</td></tr>
<tr><td style="padding:6px 0">${esc(sq.cart.shippingCourier)}</td><td style="text-align:right">${formatShipping(o.shippingFee)}</td></tr>
<tr><td style="padding:8px 0;font-size:16px;border-top:1px solid #3b0710">${esc(sq.cart.total)}</td><td style="text-align:right;font-size:16px;border-top:1px solid #3b0710">${formatPrice(o.total)}</td></tr>
</table>`;
}

const address = (o: EmailOrder) =>
  `${esc(o.fullName)}<br>${esc(o.street)}<br>${o.postalCode ? `${esc(o.postalCode)} ` : ""}${esc(o.city)}, Kosovë<br>${esc(o.phone)}${o.notes ? `<br><em>${esc(o.notes)}</em>` : ""}`;

const paymentLine = (o: EmailOrder) => `${esc(sq.payment.methods[o.paymentMethod])} · ${esc(sq.payment.status[o.paymentStatus])}`;

/** To the shop: "Porosi e re" with everything needed to prepare the parcel. */
export function adminNewOrderEmail(o: EmailOrder) {
  const cod = o.paymentMethod === "para_ne_dore";
  return {
    subject: `Porosi e re ${o.orderNumber} · ${formatPrice(o.total)}${cod ? " · Para në dorë" : ""}`,
    html: wrap(`<h1 style="font-weight:normal;font-size:24px;margin:0 0 8px">Porosi e re ${esc(o.orderNumber)}</h1>
<p style="margin:0 0 20px;font-size:14px">${paymentLine(o)}${cod ? ` · <strong>Mblidh ${formatPrice(o.total)} në dorëzim</strong>` : ""}</p>
${itemsTable(o)}
<h2 style="font-weight:normal;font-size:16px;margin:24px 0 8px">Dërgesa</h2>
<p style="font-size:14px;line-height:1.6;margin:0">${address(o)}</p>
<p style="font-size:14px;margin:16px 0 0">${esc(o.contactEmail)}</p>
<p style="margin:28px 0 0"><a href="${absoluteUrl(`/admin/porosite/${o.id}`)}" style="display:inline-block;background:#3b0710;color:#fff5ee;padding:12px 24px;text-decoration:none;font-size:13px;letter-spacing:2px;text-transform:uppercase">Hap porosinë</a></p>`),
  };
}

/** To the customer: confirmation (cash-on-delivery variant says what to pay the courier). */
export function customerConfirmationEmail(o: EmailOrder) {
  const cod = o.paymentMethod === "para_ne_dore";
  return {
    subject: `Faleminderit! Porosia ${o.orderNumber} u pranua`,
    html: wrap(`<h1 style="font-weight:normal;font-size:26px;margin:0 0 12px">${esc(sq.checkout.success.title)}, ${esc(o.fullName.split(" ")[0])}</h1>
<p style="font-size:15px;line-height:1.6;margin:0 0 8px">Porosia juaj <strong>${esc(o.orderNumber)}</strong> u pranua dhe po e përgatisim me kujdes.</p>
${cod ? `<p style="font-size:15px;line-height:1.6;margin:0 0 8px;background:#ffdcdc;padding:10px 12px">${esc(sq.checkout.success.cod)}: ${formatPrice(o.total)}, në para të gatshme.</p>` : ""}
<p style="font-size:14px;margin:0 0 20px;color:#a35d5b">${paymentLine(o)}</p>
${itemsTable(o)}
<h2 style="font-weight:normal;font-size:16px;margin:24px 0 8px">${esc(sq.checkout.review.shipTo)}</h2>
<p style="font-size:14px;line-height:1.6;margin:0">${address(o)}</p>
<p style="font-size:14px;line-height:1.6;margin:20px 0 0">Porosia arrin për 2–3 ditë pune. Ju njoftojmë kur të niset.</p>
<p style="font-size:13px;line-height:1.6;margin:16px 0 0;color:#a35d5b">Ndërrim brenda 24 orëve nga pranimi: <a href="${absoluteUrl("/nderrimet")}" style="color:#3b0710">kushtet</a>.</p>`),
  };
}

/* ---------------------------- Status changes (to the customer) ---------------------------- */

const h1 = (text: string) => `<h1 style="font-weight:normal;font-size:26px;margin:0 0 12px">${esc(text)}</h1>`;
const p = (html: string) => `<p style="font-size:15px;line-height:1.6;margin:0 0 8px">${html}</p>`;
const note = (html: string) => `<p style="font-size:15px;line-height:1.6;margin:12px 0;background:#ffdcdc;padding:10px 12px">${html}</p>`;
const small = (html: string) => `<p style="font-size:13px;line-height:1.6;margin:20px 0 0;color:#a35d5b">${html}</p>`;
const link = (href: string, text: string) => `<a href="${href}" style="color:#3b0710">${esc(text)}</a>`;
const contactLink = () => link(`mailto:${shopConfig.contact.email}`, shopConfig.contact.email);

/** What the courier still has to collect: cash on delivery that isn't paid yet. */
const owesCourier = (o: EmailOrder) => o.paymentMethod === "para_ne_dore" && o.paymentStatus !== "e_paguar";

/** "e_derguar": on its way. */
function shippedEmail(o: EmailOrder) {
  return {
    subject: `Porosia ${o.orderNumber} është nisur`,
    html: wrap(`${h1("Porosia juaj është nisur")}
${p(`Përshëndetje ${esc(o.fullName.split(" ")[0])}, porosia <strong>${esc(o.orderNumber)}</strong> është rrugës për te ju. Korrieri ju telefonon para dorëzimit.`)}
${o.trackingNumber ? p(`Numri i dërgesës: <strong>${esc(o.trackingNumber)}</strong>`) : ""}
${owesCourier(o) ? note(`Shuma për t’u paguar korrierit: <strong>${formatPrice(o.total)}</strong>, në para të gatshme.`) : ""}
${itemsTable(o)}
<h2 style="font-weight:normal;font-size:16px;margin:24px 0 8px">${esc(sq.checkout.review.shipTo)}</h2>
<p style="font-size:14px;line-height:1.6;margin:0">${address(o)}</p>
${small(`Nëse adresa ose numri i telefonit nuk është i saktë, na shkruani sa më shpejt: ${contactLink()}.`)}`),
  };
}

/** "e_dorezuar": delivered. */
function deliveredEmail(o: EmailOrder) {
  return {
    subject: `Porosia ${o.orderNumber} u dorëzua`,
    html: wrap(`${h1("Porosia juaj u dorëzua")}
${p(`Faleminderit, ${esc(o.fullName.split(" ")[0])}! Porosia <strong>${esc(o.orderNumber)}</strong> u dorëzua. Shpresojmë t’ju pëlqejë.`)}
${note(`Nëse madhësia nuk përshtatet, artikullin mund ta ndërroni brenda 24 orëve nga pranimi: ${link(absoluteUrl("/nderrimet"), "si bëhet ndërrimi")}.`)}
${itemsTable(o)}
${small(`Nuk e keni pranuar porosinë ose keni një pyetje? Na shkruani: ${contactLink()}.`)}`),
  };
}

/** "e_anuluar": cancelled. */
function cancelledEmail(o: EmailOrder) {
  return {
    subject: `Porosia ${o.orderNumber} u anulua`,
    html: wrap(`${h1("Porosia juaj u anulua")}
${p(`Përshëndetje ${esc(o.fullName.split(" ")[0])}, porosia <strong>${esc(o.orderNumber)}</strong> u anulua dhe nuk do të dërgohet.`)}
${owesCourier(o) ? p("Nuk keni asgjë për të paguar.") : ""}
${itemsTable(o)}
${small(`Nëse nuk e keni kërkuar ju anulimin ose keni një pyetje, na shkruani: ${contactLink()}.`)}`),
  };
}

/** Statuses that email the customer. "e_re" is the confirmation above; "ne_pergatitje" sends nothing on purpose. */
const statusEmails = { e_derguar: shippedEmail, e_dorezuar: deliveredEmail, e_anuluar: cancelledEmail };

export type StatusWithEmail = keyof typeof statusEmails;

export const isStatusWithEmail = (status: OrderStatus): status is StatusWithEmail => status in statusEmails;

export const orderStatusEmail = (status: StatusWithEmail, order: EmailOrder) => statusEmails[status](order);
