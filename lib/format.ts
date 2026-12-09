/*
 * Albanian formatting, implemented by hand on purpose: browsers (notably Chrome)
 * ship without "sq" locale data, so Intl would render "€24.90" on the client and
 * "24,90 €" on the server, causing hydration mismatches.
 */

const NBSP = " ";

/** Formats euro cents Albanian-style: 2490 → "24,90 €", 1249900 → "12 499,00 €". */
export function formatPrice(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.round(Math.abs(cents));
  const euros = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, "0");
  // Albanian groups thousands with a space, but only from 5 digits up (1249 stays "1249").
  const intPart = euros >= 10000 ? String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) : String(euros);
  return `${sign}${intPart},${rest}${NBSP}€`;
}

/** Whole amounts without cents ("50 €"), others as formatPrice: for thresholds in running text. */
export function formatPriceShort(cents: number): string {
  return cents % 100 === 0 ? formatPrice(cents).replace(",00", "") : formatPrice(cents);
}

const MONTHS = [
  "janar",
  "shkurt",
  "mars",
  "prill",
  "maj",
  "qershor",
  "korrik",
  "gusht",
  "shtator",
  "tetor",
  "nëntor",
  "dhjetor",
];

/** "2025-11-03T…" → "3 nëntor 2025" (UTC date, so server and client agree). */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Effective selling price in cents. */
export function effectivePrice(p: { price: number; salePrice?: number }): number {
  return p.salePrice ?? p.price;
}
