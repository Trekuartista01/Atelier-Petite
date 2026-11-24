"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiMinusLight, PiPlusLight } from "react-icons/pi";

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Ids open initially. */
  defaultOpen?: string[];
  /** Only one panel open at a time. */
  single?: boolean;
  /** Heading level for the triggers (keeps the document outline correct). */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Accessible disclosure list (button + region), soft height animation. Used on PDP and FAQ. */
export function Accordion({ items, defaultOpen = [], single = false, headingLevel = 3, className = "" }: AccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const baseId = useId();
  const Heading = `h${headingLevel}` as const;

  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : single ? [id] : [...cur, id]));

  return (
    <div className={`border-t border-brand-burgundy/15 ${className}`}>
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        const triggerId = `${baseId}-${item.id}-trigger`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div key={item.id} className="border-b border-brand-burgundy/15">
            <Heading className="m-0">
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="label text-[0.75rem] font-semibold">{item.title}</span>
                {isOpen ? <PiMinusLight className="h-4 w-4 shrink-0" aria-hidden /> : <PiPlusLight className="h-4 w-4 shrink-0" aria-hidden />}
              </button>
            </Heading>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease }}
                  className="overflow-hidden"
                >
                  <div className="pb-6 text-[0.9375rem] leading-[1.8]">{item.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
