import { normalizeSearch } from "@/lib/search";
import { SIZE_LABELS, type ProductFilters, type ProductSort, type SizeLabel } from "@/types/shop";

/*
 * URL <-> filter state for /modelet. Pure functions, shared by server and client.
 *
 *   ?kategoria=fustane|funde|bluza|komplete
 *   &madhesia=2-vjec,3-vjec
 *   &koleksioni=<collection-slug>
 *   &cmimi=25-50
 *   &rendit=cmimi-rritje|cmimi-zbritje      (default "te-rejat" is omitted)
 */

export const SORTS = {
  "te-rejat": "newest",
  "cmimi-rritje": "price_asc",
  "cmimi-zbritje": "price_desc",
} as const satisfies Record<string, ProductSort>;
export type SortSlug = keyof typeof SORTS;
export const DEFAULT_SORT: SortSlug = "te-rejat";

/** Price buckets in euro cents (inclusive, non-overlapping); labels in content/sq.ts shop.priceRanges. */
export const PRICE_RANGES = [
  { slug: "0-25", min: 0, max: 2500 },
  { slug: "25-50", min: 2501, max: 5000 },
  { slug: "50-75", min: 5001, max: 7500 },
  { slug: "75-", min: 7501, max: undefined },
] as const;
export type PriceSlug = (typeof PRICE_RANGES)[number]["slug"];

export function sizeToSlug(size: SizeLabel): string {
  return normalizeSearch(size).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
const SIZE_BY_SLUG = new Map(SIZE_LABELS.map((s) => [sizeToSlug(s), s]));

export interface ShopFilterState {
  kategoria?: string;
  madhesia: string[];
  koleksioni?: string;
  cmimi?: PriceSlug;
  rendit: SortSlug;
}

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const isSlug = (v: string | undefined) => (v && /^[a-z0-9-]{1,60}$/.test(v) ? v : undefined);

/** Lenient parse: unknown values are dropped, never thrown. */
export function parseShopParams(params: RawParams): ShopFilterState {
  const rendit = first(params.rendit);
  const cmimi = first(params.cmimi);
  const sizes = (first(params.madhesia) ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => SIZE_BY_SLUG.has(s));

  return {
    kategoria: isSlug(first(params.kategoria)),
    madhesia: [...new Set(sizes)],
    koleksioni: isSlug(first(params.koleksioni)),
    cmimi: PRICE_RANGES.find((r) => r.slug === cmimi)?.slug,
    rendit: rendit && rendit in SORTS ? (rendit as SortSlug) : DEFAULT_SORT,
  };
}

export function toProductFilters(state: ShopFilterState): ProductFilters {
  const range = PRICE_RANGES.find((r) => r.slug === state.cmimi);
  return {
    category: state.kategoria,
    collection: state.koleksioni,
    sizes: state.madhesia.map((s) => SIZE_BY_SLUG.get(s)!).filter(Boolean),
    minPrice: range?.min,
    maxPrice: range?.max,
    sort: SORTS[state.rendit],
  };
}

/** State → query string (no leading "?"); stable param order, defaults omitted. */
export function serializeShopParams(state: ShopFilterState): string {
  const p = new URLSearchParams();
  if (state.kategoria) p.set("kategoria", state.kategoria);
  if (state.madhesia.length) {
    // Keep sizes in catalogue order so equivalent filters give identical URLs.
    const ordered = SIZE_LABELS.map(sizeToSlug).filter((s) => state.madhesia.includes(s));
    p.set("madhesia", ordered.join(","));
  }
  if (state.koleksioni) p.set("koleksioni", state.koleksioni);
  if (state.cmimi) p.set("cmimi", state.cmimi);
  if (state.rendit !== DEFAULT_SORT) p.set("rendit", state.rendit);
  // URLSearchParams encodes "," as %2C; keep the URL readable.
  return p.toString().replace(/%2C/g, ",");
}

export function activeFilterCount(state: ShopFilterState): number {
  return state.madhesia.length + (state.koleksioni ? 1 : 0) + (state.cmimi ? 1 : 0);
}

export const emptyShopState: ShopFilterState = { madhesia: [], rendit: DEFAULT_SORT };
