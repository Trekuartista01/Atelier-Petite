import { imageUrl } from "@/lib/supabase/image-url";
import type { Address, Order, OrderItem, UserProfile } from "@/types/shop";

/* Supabase rows (snake_case) → app types (camelCase). Safe on server and client. */

export interface ProfileRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  created_at: string;
}
export const PROFILE_COLUMNS = "id, email, first_name, last_name, phone, created_at";

export const toProfile = (r: ProfileRow): UserProfile => ({
  id: r.id,
  email: r.email,
  firstName: r.first_name,
  lastName: r.last_name,
  phone: r.phone ?? undefined,
  createdAt: r.created_at,
});

export interface AddressRow {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  city: string;
  street: string;
  postal_code: string | null;
  notes: string | null;
  is_default: boolean;
  created_at: string;
}
export const ADDRESS_COLUMNS = "id, user_id, full_name, phone, city, street, postal_code, notes, is_default, created_at";

export const toAddress = (r: AddressRow): Address => ({
  id: r.id,
  userId: r.user_id,
  fullName: r.full_name,
  phone: r.phone,
  city: r.city,
  street: r.street,
  postalCode: r.postal_code ?? undefined,
  notes: r.notes ?? undefined,
  isDefault: r.is_default,
});

export const ORDER_COLUMNS = `id, order_number, user_id, status, payment_method, payment_status, subtotal, shipping_fee, total, country,
  shipping_full_name, shipping_phone, shipping_city, shipping_street, shipping_postal_code, shipping_notes,
  contact_email, contact_phone, tracking_number, paid_at, created_at,
  order_items (id, order_id, product_id, variant_id, product_name, product_slug, size_label, image, unit_price, quantity),
  order_status_events (status, at)`;

interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  product_slug: string;
  size_label: OrderItem["sizeLabel"];
  image: string;
  unit_price: number;
  quantity: number;
}

export interface OrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  status: Order["status"];
  payment_method: Order["paymentMethod"];
  payment_status: Order["paymentStatus"];
  subtotal: number;
  shipping_fee: number;
  total: number;
  country: Order["country"];
  shipping_full_name: string;
  shipping_phone: string;
  shipping_city: string;
  shipping_street: string;
  shipping_postal_code: string | null;
  shipping_notes: string | null;
  contact_email: string;
  contact_phone: string;
  tracking_number: string | null;
  paid_at: string | null;
  created_at: string;
  order_items: OrderItemRow[] | null;
  order_status_events: { status: Order["status"]; at: string }[] | null;
}

export const toOrder = (r: OrderRow): Order => ({
  id: r.id,
  orderNumber: r.order_number,
  userId: r.user_id ?? "",
  status: r.status,
  statusHistory: [...(r.order_status_events ?? [])].sort((a, b) => a.at.localeCompare(b.at)),
  paymentMethod: r.payment_method,
  paymentStatus: r.payment_status,
  items: (r.order_items ?? []).map((i) => ({
    id: i.id,
    orderId: i.order_id,
    productId: i.product_id ?? "",
    variantId: i.variant_id ?? "",
    productName: i.product_name,
    productSlug: i.product_slug,
    sizeLabel: i.size_label,
    image: imageUrl(i.image),
    unitPrice: i.unit_price,
    quantity: i.quantity,
  })),
  subtotal: r.subtotal,
  shippingFee: r.shipping_fee,
  total: r.total,
  country: r.country,
  shippingAddress: {
    fullName: r.shipping_full_name,
    phone: r.shipping_phone,
    city: r.shipping_city,
    street: r.shipping_street,
    postalCode: r.shipping_postal_code ?? undefined,
    notes: r.shipping_notes ?? undefined,
  },
  contactEmail: r.contact_email,
  contactPhone: r.contact_phone,
  trackingNumber: r.tracking_number ?? undefined,
  paidAt: r.paid_at ?? undefined,
  createdAt: r.created_at,
});

export const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
