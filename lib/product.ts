import { shopConfig } from "@/lib/config";
import { normalizeSearch } from "@/lib/search";
import { SIZE_CHART_CM, SIZE_LABELS, type AgeGroup, type Product, type SizeLabel, type Variant } from "@/types/shop";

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
  // Zana's admin puts 4–5 in the 5–7 group, although it starts at 4.
  if (size === "4–5 vjeç") return "5-7v";
  const age = parseInt(size, 10);
  return age <= 4 ? "2-4v" : age <= 7 ? "5-7v" : age <= 10 ? "8-10v" : "11-12v";
}

const cmBySize: Partial<Record<SizeLabel, number>> = SIZE_CHART_CM;

/** Height in cm for a size on the supplier's chart; undefined for the older single-year sizes. */
export const sizeCm = (size: SizeLabel): number | undefined => cmBySize[size];

/** The sizes of the supplier's chart, in order. */
export const CHART_SIZES: readonly SizeLabel[] = SIZE_LABELS.filter((s) => sizeCm(s) != null);

/** The sizes from before the chart, in order ("12–18 muaj" and "2 vjeç" are in both). */
const LEGACY_SIZES: readonly SizeLabel[] = SIZE_LABELS.filter((s) => sizeCm(s) == null || s === BABY_SIZE || s === "2 vjeç");

/** False only for an older single-year size with no stock left: it has been replaced, so shoppers don't need to see it. */
export const isCurrentSize = (v: Pick<Variant, "sizeLabel" | "stock">): boolean => v.stock > 0 || sizeCm(v.sizeLabel) != null;

/** Sizes to list on a product page: the chart, or the older set while the product still has stock in an older size. */
export function sizesToShow(p: { variants: Pick<Variant, "sizeLabel" | "stock">[] }): SizeLabel[] {
  const own = new Set(p.variants.filter(isCurrentSize).map((v) => v.sizeLabel));
  const base = new Set([...own].some((s) => sizeCm(s) == null) ? LEGACY_SIZES : CHART_SIZES);
  return SIZE_LABELS.filter((s) => own.has(s) || base.has(s));
}

/** Size part of a SKU: "2 vjeç" → "02Y", "3–4 vjeç" → "3-4V" (as in Zana's admin), "12–18 muaj" → "1218M". */
export function sizeSkuCode(size: SizeLabel): string {
  if (size !== BABY_SIZE && size.includes("–")) return `${size.split(" ")[0].replace("–", "-")}V`;
  return size === BABY_SIZE ? "1218M" : `${size.split(" ")[0].padStart(2, "0")}Y`;
}

/** "Fustan tweed me fjongo" → "fustan-tweed-me-fjongo" (ASCII, URL-safe). */
export function slugify(text: string): string {
  return normalizeSearch(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
