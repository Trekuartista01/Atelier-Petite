"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PiSlidersHorizontalLight, PiXLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { RollText } from "@/components/ui/RollText";
import { routes } from "@/lib/routes";
import {
  activeFilterCount,
  emptyShopState,
  serializeShopParams,
  sizeToSlug,
  type ShopFilterState,
  type SortSlug,
} from "@/lib/shop-filters";
import type { Category, Product } from "@/types/shop";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Drawer } from "@/components/ui/Drawer";
import { FilterPanel, type FilterOptions } from "./FilterPanel";

interface ShopViewProps {
  products: Product[];
  /** Nothing published at all (not just nothing matching the filters). */
  catalogueEmpty: boolean;
  state: ShopFilterState;
  categories: Pick<Category, "slug" | "name">[];
  options: FilterOptions;
}

export function ShopView({ products, catalogueEmpty, state, categories, options }: ShopViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(state);
  const [sheetOpen, setSheetOpen] = useState(false);

  const update = (next: ShopFilterState) => {
    startTransition(() => {
      setOptimistic(next);
      const qs = serializeShopParams(next);
      router.replace(qs ? `${routes.shop}?${qs}` : routes.shop, { scroll: false });
    });
  };

  const activeCount = activeFilterCount(optimistic);
  const sizeLabel = new Map<string, string>(options.sizes.map((s) => [sizeToSlug(s), s]));
  const collectionLabel = new Map(options.collections.map((c) => [c.slug, [c.name, c.nameAccent].filter(Boolean).join(" ")]));

  const pills = [
    ...optimistic.madhesia.map((slug) => ({
      key: `s-${slug}`,
      label: sizeLabel.get(slug) ?? slug,
      remove: () => update({ ...optimistic, madhesia: optimistic.madhesia.filter((s) => s !== slug) }),
    })),
    ...(optimistic.koleksioni
      ? [{ key: "c", label: collectionLabel.get(optimistic.koleksioni) ?? optimistic.koleksioni, remove: () => update({ ...optimistic, koleksioni: undefined }) }]
      : []),
    ...(optimistic.cmimi
      ? [{ key: "p", label: sq.shop.priceRanges[optimistic.cmimi], remove: () => update({ ...optimistic, cmimi: undefined }) }]
      : []),
  ];

  const clearFilters = () => update({ ...emptyShopState, kategoria: optimistic.kategoria, rendit: optimistic.rendit });

  const chipList = [
    { slug: undefined, label: sq.shop.all },
    ...categories.map((c) => ({ slug: c.slug, label: c.name })),
  ];

  return (
    <div className="intro container-site pb-20 lg:pb-28">
      {/* Category chips: Të gjitha · Fustane · Funde · Bluza · Komplete (synced to ?kategoria=). Scrolls sideways on mobile. */}
      <nav aria-label={sq.shop.categoriesLabel} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:-mx-8 md:px-8 lg:mx-0 lg:px-0">
        <ul className="flex w-max gap-2 lg:w-auto lg:flex-wrap lg:justify-center">
          {chipList.map((c) => {
            const active = optimistic.kategoria === c.slug;
            return (
              <li key={c.slug ?? "all"}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ ...optimistic, kategoria: c.slug })}
                  className={`label h-10 border px-4 text-[0.8125rem] whitespace-nowrap transition-colors duration-300 ${
                    active ? "border-brand-burgundy bg-brand-burgundy text-brand-cream" : "border-brand-burgundy/25 hover:border-brand-burgundy"
                  }`}
                >
                  {c.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Toolbar */}
      <div className="mt-8 flex items-center justify-between gap-4 border-y border-brand-burgundy/15 py-3 lg:mt-12">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="label inline-flex h-10 shrink-0 items-center gap-2 text-[0.8125rem] font-semibold lg:hidden"
          aria-haspopup="dialog"
        >
          <PiSlidersHorizontalLight className="h-5 w-5" aria-hidden />
          {sq.shop.filtersWithCount(activeCount)}
        </button>
        <p className="hidden text-[1.25rem] text-brand-mauve lg:block" aria-live="polite">
          {isPending ? sq.shop.updating : sq.shop.results(products.length)}
        </p>

        <div className="flex min-w-0 items-center gap-3">
          <label htmlFor="shop-sort" className="label hidden text-[0.8125rem] text-brand-mauve sm:block">
            {sq.shop.sort.label}
          </label>
          <select
            id="shop-sort"
            value={optimistic.rendit}
            onChange={(e) => update({ ...optimistic, rendit: e.target.value as SortSlug })}
            className="h-10 max-w-full min-w-0 cursor-pointer border border-brand-burgundy/25 bg-brand-cream pr-8 pl-3 text-[1rem] hover:border-brand-burgundy sm:text-[1.25rem]"
          >
            <option value="te-rejat">{sq.shop.sort.newest}</option>
            <option value="cmimi-rritje">{sq.shop.sort.priceAscLabel}</option>
            <option value="cmimi-zbritje">{sq.shop.sort.priceDescLabel}</option>
          </select>
        </div>
      </div>

      {/* Active filter pills */}
      {pills.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2" aria-label={sq.shop.activeFilters} role="group">
          {pills.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={p.remove}
              aria-label={sq.shop.removeFilter(p.label)}
              className="inline-flex h-8 items-center gap-2 bg-brand-blush px-3 text-[1.25rem] transition-colors hover:bg-brand-pink"
            >
              {p.label}
              <PiXLight className="h-3.5 w-3.5" aria-hidden />
            </button>
          ))}
          <button type="button" onClick={clearFilters} className="label link-underline ml-2 text-[0.8125rem]">
            {sq.shop.clearFilters}
          </button>
        </div>
      )}

      <div className="mt-8 lg:mt-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-16">
        {/* Desktop sidebar */}
        <aside aria-label={sq.shop.filters} className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+2rem)]">
            <FilterPanel state={optimistic} options={options} onChange={update} />
          </div>
        </aside>

        <section aria-labelledby="shop-results-title" aria-busy={isPending}>
          {/* Visually hidden h2 so product titles (h3) sit under a heading. */}
          <h2 id="shop-results-title" className="sr-only">
            {sq.shop.results(products.length)}
          </h2>
          <p className="mb-6 text-[1.25rem] text-brand-mauve lg:hidden" aria-live="polite">
            {sq.shop.results(products.length)}
          </p>
          <div className={`transition-opacity duration-500 ${isPending ? "opacity-50" : "opacity-100"}`}>
            {products.length > 0 ? (
              <ProductGrid products={products} layout="with-sidebar" />
            ) : catalogueEmpty ? (
              <div className="py-20 text-center">
                <h2 className="text-[1.625rem]">{sq.shop.comingSoon.title}</h2>
                <p className="mt-3 text-[1.25rem] text-brand-mauve">{sq.shop.comingSoon.body}</p>
              </div>
            ) : (
              <div className="py-20 text-center">
                <h2 className="text-[1.625rem]">{sq.shop.empty.title}</h2>
                <p className="mt-3 text-[1.25rem] text-brand-mauve">{sq.shop.empty.body}</p>
                <button type="button" onClick={() => update(emptyShopState)} className="label link-underline mt-6 text-[0.8125rem] font-semibold">
                  {sq.shop.clearFilters}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Mobile filter sheet: filters apply immediately; the button just closes. */}
      <Drawer
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        side="bottom"
        title={sq.shop.filters}
        footer={
          <div className="flex items-center gap-4">
            {activeCount > 0 && (
              <button type="button" onClick={clearFilters} className="label link-underline shrink-0 text-[0.8125rem]">
                {sq.shop.clearFilters}
              </button>
            )}
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="group label h-12 flex-1 bg-brand-burgundy font-semibold text-brand-cream disabled:opacity-60"
            >
              <RollText text={isPending ? sq.shop.updating : sq.shop.showResults(products.length)} />
            </button>
          </div>
        }
      >
        <FilterPanel state={optimistic} options={options} onChange={update} />
      </Drawer>
    </div>
  );
}

