"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiCaretDownLight, PiCheckLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import type { SortSlug } from "@/lib/shop-filters";

const options: { value: SortSlug; label: string }[] = [
  { value: "te-rejat", label: sq.shop.sort.newest },
  { value: "cmimi-rritje", label: sq.shop.sort.priceAscLabel },
  { value: "cmimi-zbritje", label: sq.shop.sort.priceDescLabel },
];

/** "Rendit" dropdown: plain text trigger and a soft floating list (ARIA select-only listbox, full keyboard support). */
export function SortMenu({ value, onChange }: { value: SortSlug; onChange: (next: SortSlug) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const current = Math.max(0, options.findIndex((o) => o.value === value));

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const show = () => {
    setActive(current);
    setOpen(true);
  };
  const choose = (i: number) => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
    if (options[i].value !== value) onChange(options[i].value);
  };

  // Focus stays on the button; the highlighted option is announced through aria-activedescendant.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const { key } = e;
    if (key === "Tab") return setOpen(false);
    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp") {
        e.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    if (key === "Escape") setOpen(false);
    else if (key === "ArrowDown") setActive((i) => Math.min(last, i + 1));
    else if (key === "ArrowUp") setActive((i) => Math.max(0, i - 1));
    else if (key === "Home") setActive(0);
    else if (key === "End") setActive(last);
    else if (key === "Enter" || key === " ") choose(active);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className="group flex h-10 max-w-full items-center gap-3"
      >
        <span id={`${id}-label`} className="label text-[0.8125rem] text-brand-mauve max-sm:sr-only">
          {sq.shop.sort.label}
        </span>
        <span id={`${id}-value`} className="truncate text-[1.125rem] transition-opacity group-hover:opacity-70 sm:text-[1.25rem]">
          {options[current].label}
        </span>
        <PiCaretDownLight className={`h-4 w-4 shrink-0 transition-transform duration-500 ease-[var(--ease-soft)] ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={`${id}-label`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full right-0 z-30 mt-3 w-max max-w-[calc(100vw-2.5rem)] min-w-full rounded-2xl bg-brand-cream p-2 shadow-[0_16px_48px_-12px_rgb(59_7_16/0.28)]"
          >
            {options.map((o, i) => {
              const selected = o.value === value;
              return (
                <li
                  key={o.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={selected}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex cursor-pointer items-center justify-between gap-8 rounded-xl px-4 py-2.5 text-[1.125rem] transition-colors duration-300 ${i === active ? "bg-brand-blush/60" : ""}`}
                >
                  {o.label}
                  <PiCheckLight className={`h-4 w-4 shrink-0 text-brand-mauve ${selected ? "" : "invisible"}`} aria-hidden />
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
