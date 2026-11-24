import { cacheLife } from "next/cache";
import { mockProducts } from "@/lib/mock/products";
import { effectivePrice } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";
import type { Product, ProductFilters, SizeLabel } from "@/types/shop";
import { SIZE_LABELS } from "@/types/shop";

/*
 * Catalogue reads. Milestone 2: replace the bodies with Supabase queries;
 * signatures and return types stay the same.
 */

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
  "use cache";
  cacheLife("hours");
  return applyFilters(mockProducts, filters);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  return mockProducts.find((p) => p.slug === slug && p.isPublished) ?? null;
}

/** All published slugs, e.g. for generateStaticParams. */
export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  return mockProducts.filter((p) => p.isPublished).map((p) => p.slug);
}

/** Same category or collection first, then newest; never the product itself. */
export async function getRelatedProducts(productId: string, limit = 4): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  const product = mockProducts.find((p) => p.id === productId);
  if (!product) return [];
  const others = mockProducts.filter((p) => p.isPublished && p.id !== productId);
  const score = (p: Product) =>
    (p.category === product.category ? 2 : 0) +
    (p.collections.some((c) => product.collections.includes(c)) ? 1 : 0);
  return others
    .sort((a, b) => score(b) - score(a) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

/** Options for the shop filter UI, derived from the published catalogue. */
export async function getProductFilterOptions(): Promise<{
  sizes: SizeLabel[];
  minPrice: number;
  maxPrice: number;
}> {
  "use cache";
  cacheLife("hours");
  const published = mockProducts.filter((p) => p.isPublished);
  const present = new Set(published.flatMap((p) => p.variants.map((v) => v.sizeLabel)));
  const prices = published.map(effectivePrice);
  return {
    sizes: SIZE_LABELS.filter((s) => present.has(s)),
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
  };
}
