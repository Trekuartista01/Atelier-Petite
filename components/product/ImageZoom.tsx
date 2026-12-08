"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { PiCaretLeftLight, PiCaretRightLight, PiXLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { useHydrated } from "@/hooks/useHydrated";

const SCALE = 2.5;
const t = sq.product.gallery;

interface ImageZoomProps {
  images: string[];
  name: string;
  /** Index of the open photo, or null when closed. */
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

/**
 * Full-screen photo viewer. Click / tap zooms in 2.5× at that point; with a mouse the zoomed photo
 * follows the pointer, on touch it is dragged. Arrow keys and buttons change photo, Esc closes. Rendered into <body>.
 */
export function ImageZoom({ images, name, index, onIndexChange, onClose }: ImageZoomProps) {
  const open = index !== null;
  const hydrated = useHydrated();
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const frameRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      setZoomed(false);
      onIndexChange((index + dir + images.length) % images.length);
    },
    [index, images.length, onIndexChange],
  );

  // Lock page scroll, focus the close button, and give focus back when the viewer closes.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go, onClose]);

  const pointAt = (clientX: number, clientY: number) => {
    const r = frameRef.current!.getBoundingClientRect();
    return {
      x: Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100)),
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!zoomed) return;
    if (e.pointerType === "mouse") {
      setOrigin(pointAt(e.clientX, e.clientY));
      return;
    }
    // Touch / pen: drag the photo (the origin moves against the finger).
    const d = drag.current;
    if (!d) return;
    const r = frameRef.current!.getBoundingClientRect();
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    d.moved += Math.abs(dx) + Math.abs(dy);
    const k = SCALE / (SCALE - 1);
    setOrigin((o) => ({
      x: Math.min(100, Math.max(0, o.x - (dx / r.width) * 100 * k)),
      y: Math.min(100, Math.max(0, o.y - (dy / r.height) * 100 * k)),
    }));
  };

  const onClick = (e: React.MouseEvent) => {
    const moved = drag.current?.moved ?? 0;
    drag.current = null;
    if (moved > 8) return; // it was a drag, not a tap
    if (zoomed) {
      setZoomed(false);
    } else {
      setOrigin(pointAt(e.clientX, e.clientY));
      setZoomed(true);
    }
  };

  const close = () => {
    setZoomed(false);
    onClose();
  };

  // Portalled to <body>: an ancestor with a transform (the page intro animation) would otherwise trap "fixed".
  if (!hydrated) return null;
  return createPortal(
    <AnimatePresence>
      {index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.zoomDialog}
          className="fixed inset-0 z-[100] bg-brand-cream"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            ref={frameRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onClick={onClick}
            className={`absolute inset-0 touch-none overflow-hidden select-none ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            title={zoomed ? t.zoomOut : t.zoomIn}
          >
            <div
              className="absolute inset-4 transition-transform duration-500 ease-[var(--ease-soft)] sm:inset-10"
              style={{ transform: `scale(${zoomed ? SCALE : 1})`, transformOrigin: `${origin.x}% ${origin.y}%` }}
            >
              <Image
                key={images[index]}
                src={images[index]}
                alt={t.imageAlt(name, index + 1, images.length)}
                fill
                sizes="100vw"
                quality={90}
                className="object-contain"
                draggable={false}
              />
            </div>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label={t.close}
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center bg-brand-cream/90 sm:top-6 sm:right-6"
          >
            <PiXLight className="h-6 w-6" aria-hidden />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t.previous}
                className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-brand-cream/90 sm:left-6"
              >
                <PiCaretLeftLight className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t.next}
                className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-brand-cream/90 sm:right-6"
              >
                <PiCaretRightLight className="h-5 w-5" aria-hidden />
              </button>
              <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[1rem] tracking-[0.2em] text-brand-mauve" aria-live="polite">
                {index + 1} / {images.length}
              </p>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
