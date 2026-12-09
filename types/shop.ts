/**
 * Domain types, shaped like the future Supabase tables (Milestone 2).
 * Field names are camelCase here; the data layer maps snake_case columns → these types.
 *
 * MONEY: every price/amount is an integer in EURO CENTS (2490 = 24,90 €).
 * Use `formatPrice()` from `lib/format.ts` to display it.
 */

/** ISO-8601 timestamp string (what Supabase returns for timestamptz). */
export type ISODateString = string;

/** Age buckets used to group sizes. The shop is for girls from 12 months to 10 years. */
export type AgeGroup = "12-18m" | "2-4v" | "5-7v" | "8-10v";

/** Every size the shop sells, in catalogue order. A product only has some of them. */
export const SIZE_LABELS = [
  "12–18 muaj",
  "2 vjeç",
  "3 vjeç",
  "4 vjeç",
  "5 vjeç",
  "6 vjeç",
  "7 vjeç",
  "8 vjeç",
  "9 vjeç",
  "10 vjeç",
] as const;

export type SizeLabel = (typeof SIZE_LABELS)[number];

export interface Variant {
  id: string;
  sizeLabel: SizeLabel;
  ageGroup: AgeGroup;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Composition, e.g. "70% pambuk, 30% poliestër". */
  material?: string;
  /** Washing / care instructions. */
  care?: string;
  /** Euro cents. */
  price: number;
  /** Euro cents. Present only when the product is on sale. */
  salePrice?: number;
  /**
   * Category slug: "fustane" | "funde" | "bluza" | "komplete".
   * A "komplete" product is a curated skirt + top combo sold as ONE product with its own sizes and stock.
   */
  category: string;
  /** Collection slugs. */
  collections: string[];
  /** Image paths/URLs, first = primary, second = hover image. 3:4 ratio. */
  images: string[];
  variants: Variant[];
  isPublished: boolean;
  createdAt: ISODateString;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  /** Second half of the name, shown in italic accent (e.g. "The Winter" + "Edit"). */
  nameAccent?: string;
  eyebrow?: string;
  description: string;
  /** e.g. "Dimër 2025" */
  season?: string;
  coverImage: string;
  /** Extra images for editorial grids. */
  gallery: { src: string; alt: string }[];
  isFeatured: boolean;
  sortOrder: number;
}

export type BannerPlacement = "home_hero" | "home_feature";

export interface Banner {
  id: string;
  placement: BannerPlacement;
  eyebrow?: string;
  title: string;
  /** Second line of the title, shown in the accent color. */
  titleAccent?: string;
  body?: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
  isActive: boolean;
  sortOrder: number;
}

/**
 * A line in the cart. Stores a display snapshot so the drawer renders without
 * refetching; prices are re-validated server-side at checkout in Milestone 2.
 */
export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  sizeLabel: SizeLabel;
  image: string;
  /** Euro cents, the effective price (salePrice ?? price) when added. */
  unitPrice: number;
  quantity: number;
  /** Max units for this line: min(stock when added, per-line cap). Re-checked server-side in Milestone 2. */
  maxQuantity: number;
}

export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  /** One of KOSOVO_CITIES. */
  city: string;
  street: string;
  postalCode?: string;
  notes?: string;
  isDefault: boolean;
}

/** ISO 3166-1 alpha-2. Kosovo only for now; Albania ("AL") can be added later. */
export type CountryCode = "XK";

export type PaymentMethod = "kartele" | "apple_pay" | "para_ne_dore";

export type PaymentStatus = "ne_pritje" | "e_paguar" | "deshtoi" | "e_rimbursuar";

/**
 * Fulfilment status, SEPARATE from PaymentStatus: cash-on-delivery orders are
 * prepared, shipped and delivered before they are paid.
 */
export type OrderStatus = "e_re" | "ne_pergatitje" | "e_derguar" | "e_dorezuar" | "e_anuluar";

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId: string;
  /** Snapshots at time of purchase. */
  productName: string;
  productSlug: string;
  sizeLabel: SizeLabel;
  image: string;
  /** Euro cents. */
  unitPrice: number;
  quantity: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: ISODateString;
}

export interface Order {
  id: string;
  /** Human-facing number, e.g. "AP-10234". */
  orderNumber: string;
  userId: string;
  /** Fulfilment status (see PaymentStatus for the money side). */
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  /** Euro cents. */
  subtotal: number;
  /** Euro cents. Flat fee from settings, applied to every order. */
  shippingFee: number;
  /** Euro cents. */
  total: number;
  country: CountryCode;
  /** Address snapshot (not a reference: addresses can change later). */
  shippingAddress: Omit<Address, "id" | "userId" | "isDefault">;
  contactEmail: string;
  contactPhone: string;
  /** Express tracking / waybill number, set by the admin when the order ships. */
  trackingNumber?: string;
  /** When the payment was confirmed (card: at checkout; cash on delivery: when the admin confirms it). */
  paidAt?: ISODateString;
  createdAt: ISODateString;
}

export type ReviewStatus = "ne_pritje" | "aprovuar" | "refuzuar";

/** Product review. Only approved reviews are public; the admin moderates the rest. */
export interface Review {
  id: string;
  productId: string;
  userId: string;
  /** Shown publicly, e.g. "Arta K." */
  authorName: string;
  /** 1–5 */
  rating: number;
  title?: string;
  body: string;
  /** The author bought this product (checked server-side in Milestone 2). */
  verifiedPurchase: boolean;
  status: ReviewStatus;
  /** Public reply from the shop. */
  reply?: string;
  createdAt: ISODateString;
}

export type AdminNotificationType = "porosi_e_re" | "vleresim_i_ri" | "stok_i_ulet";

/** Admin dashboard feed (Milestone 2: rows inserted by database triggers, pushed live via Realtime). */
export interface AdminNotification {
  id: string;
  type: AdminNotificationType;
  title: string;
  body: string;
  /** Admin page to open, e.g. /admin/porosite/ord-3 */
  href: string;
  read: boolean;
  createdAt: ISODateString;
}

/** Shop-wide settings (Milestone 2: a Supabase `settings` row). Money in euro cents. */
export interface ShopSettings {
  /** Delivery fee, charged on orders below freeShippingThreshold. */
  shippingFee: number;
  /** Orders whose subtotal reaches this amount ship free; null = no free shipping. */
  freeShippingThreshold: number | null;
  currency: "EUR";
  /** Countries we deliver to. */
  countries: CountryCode[];
  /**
   * Card (and Apple Pay) at checkout. false = cash on delivery only (launch).
   * Mirrors settings.card_payments_enabled; place_order() enforces it either way.
   */
  cardPaymentsEnabled: boolean;
  /** Show Apple Pay at checkout and in the footer (only when card payments are on). */
  applePayEnabled: boolean;
}

/** profiles.role. Permissions are always checked on the server / in RLS, never from client state. */
export type UserRole = "customer" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  createdAt: ISODateString;
}

/* ---------- Query shapes for lib/data ---------- */

export type ProductSort = "newest" | "price_asc" | "price_desc";

export interface ProductFilters {
  category?: string;
  collection?: string;
  sizes?: SizeLabel[];
  /** Euro cents, inclusive. Compared against the effective price. */
  minPrice?: number;
  maxPrice?: number;
  query?: string;
  sort?: ProductSort;
  limit?: number;
}
