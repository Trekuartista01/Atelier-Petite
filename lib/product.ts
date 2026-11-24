import { shopConfig } from "@/lib/config";
import { normalizeSearch } from "@/lib/search";
import type { AgeGroup, Product, SizeLabel, Variant } from "@/types/shop";

export type StockState = "in" | "low" | "out";

export function variantStockState(v: Pick<Variant, "stock">): StockState {
  if (v.stock <= 0) return "out";
  if (v.stock <= shopConfig.lowStockThreshold) return "low";
  return "in";
}

export function isSoldOut(p: Pick<Product, "variants">): boolean {
  return p.variants.every((v) => v.stock <= 0);
}

export function isOnSale(p: Pick<Product, "price" | "salePrice">): boolean {
  return p.salePrice != null && p.salePrice < p.price;
}

export function isPlaceholderImage(src: string): boolean {
  return src.startsWith("/placeholder/");
}

/** Age bucket for a size label ("2 vjeç" → "2-4v"). */
export function ageGroupFor(size: SizeLabel): AgeGroup {
  const age = parseInt(size, 10);
  return age <= 4 ? "2-4v" : age <= 7 ? "5-7v" : "8-10v";
}

/** "Fustan tweed me fjongo" → "fustan-tweed-me-fjongo" (ASCII, URL-safe). */
export function slugify(text: string): string {
  return normalizeSearch(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
