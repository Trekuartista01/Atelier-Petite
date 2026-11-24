"use client";

import { sq } from "@/content/sq";
import { PRICE_RANGES, sizeToSlug, type ShopFilterState } from "@/lib/shop-filters";
import type { Collection, SizeLabel } from "@/types/shop";

export interface FilterOptions {
  sizes: SizeLabel[];
  collections: Pick<Collection, "slug" | "name" | "nameAccent">[];
}

interface FilterPanelProps {
  state: ShopFilterState;
  options: FilterOptions;
  onChange: (next: ShopFilterState) => void;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-brand-burgundy/15 py-6 first:pt-0">
      <legend className="eyebrow float-left mb-4 w-full text-[0.6875rem]">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

const chip =
  "inline-flex min-h-10 min-w-[3.25rem] cursor-pointer items-center justify-center border px-3 text-[0.8125rem] transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-burgundy";

function RadioRow({
  name,
  checked,
  label,
  onSelect,
}: {
  name: string;
  checked: boolean;
  label: string;
  onSelect: () => void;
}) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 py-1.5 text-[0.9375rem]">
      <input type="radio" name={name} checked={checked} onChange={onSelect} onClick={checked ? onSelect : undefined} className="peer sr-only" />
      <span
        aria-hidden
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-brand-burgundy/50 peer-checked:border-brand-burgundy peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-burgundy"
      >
        <span className={`h-2 w-2 rounded-full bg-brand-burgundy transition-transform duration-300 ${checked ? "scale-100" : "scale-0"}`} />
      </span>
      <span className={checked ? "text-brand-burgundy" : "text-brand-burgundy/80 group-hover:text-brand-burgundy"}>{label}</span>
    </label>
  );
}

/** Size, collection and price filters (category lives in the chip row above the grid). */
export function FilterPanel({ state, options, onChange }: FilterPanelProps) {
  const toggleSize = (slug: string) =>
    onChange({
      ...state,
      madhesia: state.madhesia.includes(slug) ? state.madhesia.filter((s) => s !== slug) : [...state.madhesia, slug],
    });

  return (
    <div>
      <Group title={sq.shop.filterLabels.size}>
        <div className="flex flex-wrap gap-2">
          {options.sizes.map((size) => {
            const slug = sizeToSlug(size);
            const checked = state.madhesia.includes(slug);
            return (
              <label
                key={slug}
                className={`${chip} ${checked ? "border-brand-burgundy bg-brand-burgundy text-brand-cream" : "border-brand-burgundy/25 hover:border-brand-burgundy"}`}
              >
                <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggleSize(slug)} />
                {size}
              </label>
            );
          })}
        </div>
      </Group>

      <Group title={sq.shop.filterLabels.collection}>
        {/* Clicking the selected option again clears it */}
        {options.collections.map((c) => (
          <RadioRow
            key={c.slug}
            name="koleksioni"
            checked={state.koleksioni === c.slug}
            label={[c.name, c.nameAccent].filter(Boolean).join(" ")}
            onSelect={() => onChange({ ...state, koleksioni: state.koleksioni === c.slug ? undefined : c.slug })}
          />
        ))}
      </Group>

      <Group title={sq.shop.filterLabels.price}>
        {PRICE_RANGES.map((r) => (
          <RadioRow
            key={r.slug}
            name="cmimi"
            checked={state.cmimi === r.slug}
            label={sq.shop.priceRanges[r.slug]}
            onSelect={() => onChange({ ...state, cmimi: state.cmimi === r.slug ? undefined : r.slug })}
          />
        ))}
      </Group>
    </div>
  );
}
