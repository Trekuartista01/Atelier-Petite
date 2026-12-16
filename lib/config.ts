/**
 * Static shop constants. Shipping fee, currency, countries and the Apple Pay flag
 * live in the shop settings (lib/data/settings.ts).
 */
export const shopConfig = {
  maxQuantityPerLine: 10,
  /** Most pieces in one order without an account (all sizes together): one fake order can't empty the stock. */
  guestMaxPieces: 10,
  /** Show "Vetëm X të mbetura" at or below this stock. */
  lowStockThreshold: 3,
  // TODO(client): confirm business details.
  contact: {
    email: "info@atelierpetite.shop",
    address: "Prishtinë, Kosovë",
    facebook: "atelierpetite",
    facebookUrl: "https://www.facebook.com/atelierpetiteks",
    instagram: "atelierpetite",
    instagramUrl: "https://www.instagram.com/atelierpetite.ks/",
    /** Embedded map query for the Kontakt page. */
    mapQuery: "Prishtinë, Kosovë",
  },
} as const;
