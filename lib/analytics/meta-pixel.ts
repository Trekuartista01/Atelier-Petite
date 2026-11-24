/*
 * Meta (Facebook/Instagram) Pixel helpers. The pixel script is only loaded by <MetaPixel/>
 * after the shopper accepts MARKETING cookies; until then every call here is a silent no-op.
 *
 * TODO(client): Meta Pixel ID → NEXT_PUBLIC_META_PIXEL_ID.
 * Milestone 2: mirror Purchase server-side with the Conversions API, using the same eventID
 * (the order number) so Meta de-duplicates browser + server events.
 */

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };

declare global {
  interface Window {
    fbq?: Fbq;
  }
}

export type PixelEvent = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "AddPaymentInfo" | "Purchase";

export interface PixelItem {
  /** Product id (matches the catalogue feed). */
  id: string;
  quantity: number;
  /** Euro cents. */
  unitPrice: number;
}

const euros = (cents: number) => Math.round(cents) / 100;

/** Standard e-commerce payload: content_ids, contents, value, currency. */
export function pixelPayload(items: PixelItem[], extra: Record<string, unknown> = {}) {
  return {
    content_type: "product",
    content_ids: [...new Set(items.map((i) => i.id))],
    contents: items.map((i) => ({ id: i.id, quantity: i.quantity, item_price: euros(i.unitPrice) })),
    num_items: items.reduce((n, i) => n + i.quantity, 0),
    value: euros(items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)),
    currency: "EUR",
    ...extra,
  };
}

/** Sends an event if the pixel is loaded (i.e. consent given and an ID configured). */
export function trackPixel(event: PixelEvent, params?: Record<string, unknown>, eventId?: string) {
  if (typeof window === "undefined" || !window.fbq) return;
  if (eventId) window.fbq("track", event, params ?? {}, { eventID: eventId });
  else window.fbq("track", event, params ?? {});
}
