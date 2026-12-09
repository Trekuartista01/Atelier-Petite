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

const BABY_SIZE: SizeLabel = "12–18 muaj";

/** Age bucket for a size label ("2 vjeç" → "2-4v", "12–18 muaj" → "12-18m"). */
export function ageGroupFor(size: SizeLabel): AgeGroup {
  if (size === BABY_SIZE) return "12-18m";
  const age = parseInt(size, 10);
  return age <= 4 ? "2-4v" : age <= 7 ? "5-7v" : "8-10v";
}

/** Size part of a SKU: "2 vjeç" → "02Y", "12–18 muaj" → "1218M". */
export function sizeSkuCode(size: SizeLabel): string {
  return size === BABY_SIZE ? "1218M" : `${size.split(" ")[0].padStart(2, "0")}Y`;
}

/** "Fustan tweed me fjongo" → "fustan-tweed-me-fjongo" (ASCII, URL-safe). */
export function slugify(text: string): string {
  return normalizeSearch(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
