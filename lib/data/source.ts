import "server-only";
import { getPublicSupabase } from "@/lib/supabase/public";
import { mockProducts } from "@/lib/mock/products";
import { mockCollections } from "@/lib/mock/collections";
import { mockCategories } from "@/lib/mock/categories";
import { mockBanners } from "@/lib/mock/banners";
import { mockReviews } from "@/lib/mock/reviews";
import type { AgeGroup, Banner, BannerPlacement, Category, Collection, Product, Review, SizeLabel } from "@/types/shop";

/*
 * The ONE place that knows the catalogue's table and column names (the shared Supabase project,
 * managed from Zana's admin). If her tables or her API differ, only this file changes: every
 * function returns the app types from types/shop.ts.
 *
 * Without Supabase configured (local dev without .env.local keys) it falls back to the mock
 * catalogue so the site still renders. Production always has the keys, so it never sees mocks.
 *
 * Callers (lib/data/*) wrap these in "use cache" with the CATALOGUE_TAG; /api/revalidate clears it.
 */

export const CATALOGUE_TAG = "catalogue";

/** A read failed: throw so the cached function doesn't store an empty catalogue. */
function fail(what: string, error: { message: string }): never {
  throw new Error(`catalogue_${what}_unavailable: ${error.message}`);
}

/* ---------------------------------- Products --------------------------------- */

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  material: string | null;
  care: string | null;
  price: number;
  sale_price: number | null;
  images: string[] | null;
  is_published: boolean;
  created_at: string;
  category: { slug: string } | null;
  product_collections: { collection: { slug: string } | null }[];
  product_variants: { id: string; size_label: SizeLabel; age_group: AgeGroup; stock: number; sku: string }[];
}

const PRODUCT_COLUMNS = `id, slug, name, description, material, care, price, sale_price, images, is_published, created_at,
  category:categories (slug),
  product_collections (collection:collections (slug)),
  product_variants (id, size_label, age_group, stock, sku)`;

const SIZE_ORDER = (s: SizeLabel) => parseInt(s, 10);

/** Storage paths ("products/x.jpg") → public URLs; full URLs and site paths ("/images/…") pass through. */
function imageUrl(src: string): string {
  if (!src || src.startsWith("/") || /^https?:\/\//.test(src)) return src;
  const supabase = getPublicSupabase();
  return supabase ? supabase.storage.from("product-images").getPublicUrl(src).data.publicUrl : src;
}

const toProduct = (r: ProductRow): Product => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  description: r.description,
  material: r.material ?? undefined,
  care: r.care ?? undefined,
  price: r.price,
  salePrice: r.sale_price ?? undefined,
  category: r.category?.slug ?? "",
  collections: r.product_collections.flatMap((pc) => (pc.collection ? [pc.collection.slug] : [])),
  images: (r.images ?? []).map(imageUrl),
  variants: [...r.product_variants]
    .sort((a, b) => SIZE_ORDER(a.size_label) - SIZE_ORDER(b.size_label))
    .map((v) => ({ id: v.id, sizeLabel: v.size_label, ageGroup: v.age_group, stock: v.stock, sku: v.sku })),
  isPublished: r.is_published,
  createdAt: r.created_at,
});

/** Every PUBLISHED product with its sizes and stock (RLS hides unpublished ones from anon anyway). */
export async function fetchProducts(): Promise<Product[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return mockProducts.filter((p) => p.isPublished);
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .returns<ProductRow[]>();
  if (error) fail("products", error);
  return data.map(toProduct);
}

/* ------------------------------ Collections etc. ----------------------------- */

interface CollectionRow {
  id: string;
  slug: string;
  name: string;
  name_accent: string | null;
  eyebrow: string | null;
  description: string;
  season: string | null;
  cover_image: string;
  gallery: { src: string; alt: string }[] | null;
  is_featured: boolean;
  sort_order: number;
}

export async function fetchCollections(): Promise<Collection[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return mockCollections;
  const { data, error } = await supabase
    .from("collections")
    .select("id, slug, name, name_accent, eyebrow, description, season, cover_image, gallery, is_featured, sort_order")
    .order("sort_order")
    .returns<CollectionRow[]>();
  if (error) fail("collections", error);
  return data.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    nameAccent: r.name_accent ?? undefined,
    eyebrow: r.eyebrow ?? undefined,
    description: r.description,
    season: r.season ?? undefined,
    coverImage: imageUrl(r.cover_image),
    gallery: (r.gallery ?? []).map((g) => ({ src: imageUrl(g.src), alt: g.alt })),
    isFeatured: r.is_featured,
    sortOrder: r.sort_order,
  }));
}

export async function fetchCategories(): Promise<Category[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return mockCategories;
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, sort_order")
    .order("sort_order")
    .returns<{ id: string; slug: string; name: string; sort_order: number }[]>();
  if (error) fail("categories", error);
  return data.map((r) => ({ id: r.id, slug: r.slug, name: r.name, sortOrder: r.sort_order }));
}

interface BannerRow {
  id: string;
  placement: BannerPlacement;
  eyebrow: string | null;
  title: string;
  title_accent: string | null;
  body: string | null;
  cta_label: string;
  cta_href: string;
  image: string;
  image_alt: string;
  is_active: boolean;
  sort_order: number;
}

/** Active banners (table: public.banners, see supabase/migrations/…_banners.sql). */
export async function fetchBanners(): Promise<Banner[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return mockBanners.filter((b) => b.isActive);
  const { data, error } = await supabase
    .from("banners")
    .select("id, placement, eyebrow, title, title_accent, body, cta_label, cta_href, image, image_alt, is_active, sort_order")
    .eq("is_active", true)
    .order("sort_order")
    .returns<BannerRow[]>();
  if (error) fail("banners", error);
  return data.map((r) => ({
    id: r.id,
    placement: r.placement,
    eyebrow: r.eyebrow ?? undefined,
    title: r.title,
    titleAccent: r.title_accent ?? undefined,
    body: r.body ?? undefined,
    ctaLabel: r.cta_label,
    ctaHref: r.cta_href,
    image: imageUrl(r.image),
    imageAlt: r.image_alt,
    isActive: r.is_active,
    sortOrder: r.sort_order,
  }));
}

interface ReviewRow {
  id: string;
  product_id: string;
  user_id: string;
  author_name: string;
  rating: number;
  title: string | null;
  body: string;
  verified_purchase: boolean;
  status: Review["status"];
  reply: string | null;
  created_at: string;
}

/** APPROVED reviews of one product (anon RLS only returns approved ones; the filter makes it explicit). */
export async function fetchApprovedReviews(productId: string): Promise<Review[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return mockReviews.filter((r) => r.productId === productId && r.status === "aprovuar");
  const { data, error } = await supabase
    .from("reviews")
    .select("id, product_id, user_id, author_name, rating, title, body, verified_purchase, status, reply, created_at")
    .eq("product_id", productId)
    .eq("status", "aprovuar")
    .order("created_at", { ascending: false })
    .returns<ReviewRow[]>();
  if (error) fail("reviews", error);
  return data.map((r) => ({
    id: r.id,
    productId: r.product_id,
    userId: r.user_id,
    authorName: r.author_name,
    rating: r.rating,
    title: r.title ?? undefined,
    body: r.body,
    verifiedPurchase: r.verified_purchase,
    status: r.status,
    reply: r.reply ?? undefined,
    createdAt: r.created_at,
  }));
}
