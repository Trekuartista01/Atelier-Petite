"use client";

import { useEffect } from "react";

/**
 * Glides the page between mouse-wheel steps (Lenis) instead of jumping. Mouse/trackpad only: touch keeps the
 * phone's own scrolling, and prefers-reduced-motion turns it off. Loaded after the page, so it costs nothing up front.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let cancelled = false;
    let cleanup = () => {};

    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.14,
        // Read the page height live. Lenis otherwise caches it and only re-measures when <html> changes size, which
        // never happens here (h-full): after going from a short page to a long one, scrolling got stuck.
        naiveDimensions: true,
        // Drawers, menus and scrollable side panels scroll by themselves.
        prevent: (node) => node.matches?.('[role="dialog"], .overflow-y-auto'),
        // useScrollLock hides the page's overflow while an overlay is open: don't scroll behind it.
        virtualScroll: () => document.documentElement.style.overflow !== "hidden",
      });
      // A click, key press or back/forward ends the glide, so it can't fight a page change or a jump to the top.
      const settle = () => {
        if (lenis.isScrolling === "smooth") lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      };
      const events = ["pointerdown", "keydown", "popstate"] as const;
      for (const type of events) window.addEventListener(type, settle, { capture: true, passive: true });
      cleanup = () => {
        for (const type of events) window.removeEventListener(type, settle, { capture: true });
        lenis.destroy();
      };
    }).catch(() => {}); // couldn't load: normal scrolling stays

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return null;
}
