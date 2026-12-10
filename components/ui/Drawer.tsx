"use client";

import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PiXLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { useDialog, useScrollLock } from "@/hooks/useDialog";
import { useHydrated } from "@/hooks/useHydrated";

type Side = "right" | "left" | "bottom";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: Side;
  /** Sticky footer area (e.g. "Shfaq rezultatet", checkout button). */
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** Extra classes for the panel (width etc.). */
  className?: string;
}

const ease = [0.22, 1, 0.36, 1] as const;

const panelPosition: Record<Side, string> = {
  right: "inset-y-0 right-0 h-full w-full max-w-md border-l",
  left: "inset-y-0 left-0 h-full w-full max-w-md border-r",
  bottom: "inset-x-0 bottom-0 max-h-[88svh] w-full border-t",
};

const offscreen: Record<Side, { x?: string; y?: string }> = {
  right: { x: "100%" },
  left: { x: "-100%" },
  bottom: { y: "100%" },
};

/**
 * Modal side/bottom sheet: scrim, slide-in panel, Escape/focus-trap/scroll-lock via useDialog.
 * Rendered into <body>: inside a sticky or animated parent (the product column), `fixed` would be relative to that
 * parent and the z-index trapped under the header.
 */
export function Drawer({ open, onClose, title, side = "right", footer, children, className = "" }: DrawerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialog(open, onClose, ref, { lockScroll: false });
  // Scroll stays locked until the panel has finished sliding out: unlocking at the start brings the scrollbar
  // back mid-animation, which shifts the page and the closing panel sideways (looked like it closed twice).
  const [exiting, setExiting] = useState(false);
  // Set while rendering, not in an effect, so the lock never drops between "open" and "exiting".
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    setExiting(!open);
  }
  useScrollLock(open || exiting);

  const hydrated = useHydrated();
  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence onExitComplete={() => setExiting(false)}>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-brand-burgundy/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={`absolute flex flex-col border-brand-burgundy/15 bg-brand-cream focus:outline-none ${panelPosition[side]} ${className}`}
            initial={offscreen[side]}
            animate={{ x: 0, y: 0 }}
            exit={offscreen[side]}
            transition={{ duration: 0.55, ease }}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-brand-burgundy/15 px-5 py-4 sm:px-7 sm:py-5">
              <h2 id={titleId} className="eyebrow text-[1rem]">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="-mr-2 inline-flex h-10 w-10 items-center justify-center transition-opacity hover:opacity-60"
                aria-label={sq.common.close}
              >
                <PiXLight className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">{children}</div>
            {footer && <div className="shrink-0 border-t border-brand-burgundy/15 px-5 py-4 sm:px-7">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
