"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiCaretDownLight, PiCheckBold } from "react-icons/pi";
import { sq } from "@/content/sq";
import { PRICE_RANGES, sizeToSlug, type ShopFilterState } from "@/lib/shop-filters";
import type { Collection, SizeLabel } from "@/types/shop";

export interface FilterOptions {
  sizes: readonly SizeLabel[];
  collections: Pick<Collection, "slug" | "name" | "nameAccent">[];
}

interface FilterPanelProps {
  state: ShopFilterState;
  options: FilterOptions;
  onChange: (next: ShopFilterState) => void;
}

const ease = [0.22, 1, 0.36, 1] as const;

/** One filter: a heading that drops its options down when clicked. Starts open when something in it is selected. */
function Group({ title, selected, children }: { title: string; selected: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(selected > 0);
  const id = useId();

  return (
    <div className="border-b border-brand-burgundy/15">
      <button
        id={`${id}-trigger`}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 py-4 text-left transition-opacity hover:opacity-70"
      >
        <span className="eyebrow text-[1rem]">
          {title}
          {selected > 0 && <span className="ml-2 tracking-normal text-brand-mauve">({selected})</span>}
        </span>
        <PiCaretDownLight className={`h-4 w-4 shrink-0 transition-transform duration-500 ease-[var(--ease-soft)] ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="group"
            aria-labelledby={`${id}-trigger`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
            // The side padding keeps focus outlines from being cut off by overflow-hidden.
            className="-mx-1 overflow-hidden px-1"
          >
            <div className="pt-1 pb-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** One option. Radios (one choice) are round and clear when clicked again; checkboxes (several choices) are square. */
function OptionRow({ type, name, checked, label, onSelect }: { type: "radio" | "checkbox"; name: string; checked: boolean; label: string; onSelect: () => void }) {
  const radio = type === "radio";
  return (
    <label className="group flex cursor-pointer items-center gap-3 py-1.5 text-[1.25rem]">
      <input type={type} name={name} checked={checked} onChange={onSelect} onClick={radio && checked ? onSelect : undefined} className="peer sr-only" />
      <span
        aria-hidden
        className={`flex h-4 w-4 shrink-0 items-center justify-center border border-brand-burgundy/50 transition-colors duration-300 peer-checked:border-brand-burgundy peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-burgundy ${
          radio ? "rounded-full" : "rounded-[3px] peer-checked:bg-brand-burgundy"
        }`}
      >
        {radio ? (
          <span className={`h-2 w-2 rounded-full bg-brand-burgundy transition-transform duration-300 ${checked ? "scale-100" : "scale-0"}`} />
        ) : (
          <PiCheckBold className={`h-2.5 w-2.5 text-brand-cream transition-transform duration-300 ${checked ? "scale-100" : "scale-0"}`} />
        )}
      </span>
      <span className={checked ? "text-brand-burgundy" : "text-brand-burgundy/80 group-hover:text-brand-burgundy"}>{label}</span>
    </label>
  );
}

/** Age, collection and price filters (category lives in the chip row above the grid). */
export function FilterPanel({ state, options, onChange }: FilterPanelProps) {
  // Desktop sidebar and mobile sheet can both be mounted: keep their radio groups apart.
  const id = useId();
  const toggleSize = (slug: string) =>
    onChange({
      ...state,
      madhesia: state.madhesia.includes(slug) ? state.madhesia.filter((s) => s !== slug) : [...state.madhesia, slug],
    });

  return (
    <div>
      <Group title={sq.shop.filterLabels.size} selected={state.madhesia.length}>
        {options.sizes.map((size) => {
          const slug = sizeToSlug(size);
          return <OptionRow key={slug} type="checkbox" name={`${id}-madhesia`} checked={state.madhesia.includes(slug)} label={size} onSelect={() => toggleSize(slug)} />;
        })}
      </Group>

      <Group title={sq.shop.filterLabels.collection} selected={state.koleksioni ? 1 : 0}>
        {options.collections.map((c) => (
          <OptionRow
            key={c.slug}
            type="radio"
            name={`${id}-koleksioni`}
            checked={state.koleksioni === c.slug}
            label={[c.name, c.nameAccent].filter(Boolean).join(" ")}
            onSelect={() => onChange({ ...state, koleksioni: state.koleksioni === c.slug ? undefined : c.slug })}
          />
        ))}
      </Group>

      <Group title={sq.shop.filterLabels.price} selected={state.cmimi ? 1 : 0}>
        {PRICE_RANGES.map((r) => (
          <OptionRow
            key={r.slug}
            type="radio"
            name={`${id}-cmimi`}
            checked={state.cmimi === r.slug}
            label={sq.shop.priceRanges[r.slug]}
            onSelect={() => onChange({ ...state, cmimi: state.cmimi === r.slug ? undefined : r.slug })}
          />
        ))}
      </Group>
    </div>
  );
}
