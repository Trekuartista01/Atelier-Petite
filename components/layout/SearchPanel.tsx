"use client";

import Form from "next/form";
import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiMagnifyingGlassLight, PiXLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { useDialog } from "@/hooks/useDialog";

interface SearchPanelProps {
  open: boolean;
  onClose: () => void;
}

/** Drops down under the header. Plain GET form → works without JS too. */
export function SearchPanel({ open, onClose }: SearchPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(open, onClose, panelRef, { lockScroll: false });

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="search-scrim"
            // Inside the header's stacking context: under the header bar, over the page.
            className="fixed inset-0 -z-10 bg-brand-burgundy/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            key="search-panel"
            ref={panelRef}
            id="site-search"
            role="dialog"
            aria-modal="false"
            aria-label={sq.header.search}
            className="absolute inset-x-0 top-full z-40 border-b border-brand-burgundy/15 bg-brand-cream"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <Form action={routes.search} onSubmit={onClose} className="container-site flex items-center gap-3 py-5 lg:py-8">
              <label htmlFor="site-search-input" className="sr-only">
                {sq.header.search}
              </label>
              <PiMagnifyingGlassLight className="h-5 w-5 shrink-0 text-brand-mauve" aria-hidden />
              <input
                id="site-search-input"
                data-autofocus
                type="search"
                name="q"
                required
                autoComplete="off"
                placeholder={sq.header.searchPlaceholder}
                className="min-w-0 flex-1 border-0 bg-transparent py-2 text-[1.375rem] placeholder:text-brand-mauve/70 focus:outline-none lg:text-[2rem]"
              />
              <button type="submit" className="label hidden border border-brand-burgundy px-5 py-3 transition-colors duration-300 hover:bg-brand-burgundy hover:text-brand-cream sm:inline-block">
                {sq.header.searchSubmit}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center transition-opacity hover:opacity-60"
                aria-label={sq.header.close}
              >
                <PiXLight className="h-5 w-5" aria-hidden />
              </button>
            </Form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
