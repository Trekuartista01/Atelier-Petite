"use client";

import { useId, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sq } from "@/content/sq";
import { RollText } from "@/components/ui/RollText";
import { useDialog } from "@/hooks/useDialog";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** On-brand replacement for window.confirm (alertdialog, focus starts on "Anulo"). */
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();
  useDialog(open, onCancel, ref);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-brand-burgundy/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
          />
          <motion.div
            ref={ref}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={bodyId}
            className="relative w-full max-w-md bg-brand-cream p-7 sm:p-9"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 id={titleId} className="text-[1.625rem] leading-tight">
              {title}
            </h2>
            <p id={bodyId} className="mt-3 text-[1.25rem] leading-relaxed text-brand-mauve">
              {body}
            </p>
            <div className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                data-autofocus
                onClick={onCancel}
                className="group label h-12 border border-brand-burgundy px-6 font-semibold transition-colors hover:bg-brand-burgundy hover:text-brand-cream"
              >
                <RollText text={sq.common.cancel} />
              </button>
              <button type="button" onClick={onConfirm} className="group label h-12 bg-brand-burgundy px-6 font-semibold text-brand-cream transition-colors hover:bg-brand-mauve">
                <RollText text={confirmLabel} />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
