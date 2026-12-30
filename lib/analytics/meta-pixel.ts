/*
 * Meta (Facebook/Instagram) Pixel helpers. The pixel script is only loaded by <MetaPixel/>
 * after the shopper accepts MARKETING cookies. Until they choose, events are held in memory and nothing is
 * sent; accepting sends the ones from the page they are on, refusing discards them all.
 *
 * The Pixel ID is set in Vercel (Production) as NEXT_PUBLIC_META_PIXEL_ID.
 * Milestone 2: mirror Purchase server-side with the Conversions API, using the same eventID
 * (the order number) so Meta de-duplicates browser + server events.
 */

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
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

/** "waiting": no cookie choice known yet. "on": consent given and pixel loaded. "off": refused, withdrawn or admin. */
type PixelState = "waiting" | "on" | "off";

let state: PixelState = "waiting";
let held: { path: string; send: () => void }[] = [];

/** Set by <MetaPixel/>. Anything but "waiting" settles the held events, so call it after PageView is sent. */
export function setPixelState(next: PixelState) {
  state = next;
  if (next === "waiting") return;
  const events = held;
  held = [];
  // Only the page the shopper is on: pages seen before they agreed are never reported.
  if (next === "on") events.filter((e) => e.path === window.location.pathname).forEach((e) => e.send());
}

/** Sends an event to the pixel, or holds it until the shopper has made a cookie choice. */
export function trackPixel(event: PixelEvent, params?: Record<string, unknown>, eventId?: string) {
  if (typeof window === "undefined" || !META_PIXEL_ID || state === "off") return;
  const send = () => {
    if (eventId) window.fbq?.("track", event, params ?? {}, { eventID: eventId });
    else window.fbq?.("track", event, params ?? {});
  };
  if (state === "on") send();
  else held.push({ path: window.location.pathname, send });
}
