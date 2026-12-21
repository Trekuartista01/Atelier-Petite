import { cacheLife, cacheTag } from "next/cache";
import { CATALOGUE_TAG, fetchProducts } from "./source";
import { effectivePrice } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";
import { CHART_SIZES, isCurrentSize } from "@/lib/product";
import { SIZE_LABELS, type Product, type ProductFilters, type SizeLabel } from "@/types/shop";

/*
 * Catalogue reads from the shared Supabase project (tables: see ./source.ts).
 * Cached for minutes, so stock and prices edited in Zana's admin show up quickly;
 * POST /api/revalidate clears the cache at once. place_order() re-checks stock and prices anyway.
 */

/** Every published product, cached once and shared by all the reads below. */
async function catalogue(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("minutes");
  return fetchProducts();
}


function applyFilters(products: Product[], f: ProductFilters): Product[] {
  let list = products.filter((p) => p.isPublished);

  if (f.category) list = list.filter((p) => p.category === f.category);
  if (f.collection) list = list.filter((p) => p.collections.includes(f.collection!));
  if (f.sizes?.length) {
    const wanted = new Set<SizeLabel>(f.sizes);
    // Only sizes that can actually be bought.
    list = list.filter((p) => p.variants.some((v) => v.stock > 0 && wanted.has(v.sizeLabel)));
  }
  if (f.minPrice != null) list = list.filter((p) => effectivePrice(p) >= f.minPrice!);
  if (f.maxPrice != null) list = list.filter((p) => effectivePrice(p) <= f.maxPrice!);
  if (f.query) {
    const terms = normalizeSearch(f.query).split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const haystack = normalizeSearch(`${p.name} ${p.description} ${p.category}`);
      return terms.every((t) => haystack.includes(t));
    });
  }

  switch (f.sort ?? "newest") {
    case "price_asc":
      list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
      break;
    case "price_desc":
      list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
      break;
    default:
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return f.limit ? list.slice(0, f.limit) : list;
}

export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  return applyFilters(await catalogue(), filters);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await catalogue()).find((p) => p.slug === slug && p.isPublished) ?? null;
}

/** All published slugs, e.g. for generateStaticParams. */
export async function getProductSlugs(): Promise<string[]> {
  return (await catalogue()).filter((p) => p.isPublished).map((p) => p.slug);
}

/** Same category or collection first, then newest; never the product itself. */
export async function getRelatedProducts(productId: string, limit = 4): Promise<Product[]> {
  const products = await catalogue();
  const product = products.find((p) => p.id === productId);
  if (!product) return [];
  const others = products.filter((p) => p.isPublished && p.id !== productId);
  const score = (p: Product) =>
    (p.category === product.category ? 2 : 0) +
    (p.collections.some((c) => product.collections.includes(c)) ? 1 : 0);
  return others
    .sort((a, b) => score(b) - score(a) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

/** Options for the shop filter UI, derived from the published catalogue. */
export async function getProductFilterOptions(): Promise<{
  /** Published products in the whole catalogue (0 = nothing in the shop yet). */
  count: number;
  /** Sizes at least one published product has, in order. */
  sizes: readonly SizeLabel[];
  minPrice: number;
  maxPrice: number;
}> {
  const published = (await catalogue()).filter((p) => p.isPublished);
  const prices = published.map(effectivePrice);
  const offered = new Set(published.flatMap((p) => p.variants.filter(isCurrentSize).map((v) => v.sizeLabel)));
  return {
    count: published.length,
    sizes: offered.size ? SIZE_LABELS.filter((s) => offered.has(s)) : CHART_SIZES,
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
  };
}
