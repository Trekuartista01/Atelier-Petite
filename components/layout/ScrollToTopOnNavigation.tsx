"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** The page a link click is navigating to (pathname + search), until that page has rendered. */
let pendingTop: string | null = null;

const here = () => location.pathname + location.search;

/**
 * Clicking a link always starts the destination page at the very top.
 *  - Another page: once it has rendered, jump to the top. Next's own scroll only brings the page content into
 *    view, which could land below the announcement bar or partway down (the homepage opened at the bow animation).
 *  - The page you are on ("Ballina" on the homepage, the logo…): Next treats it as a refresh and keeps the scroll
 *    position, so scroll back up (smoothly, or instantly with prefers-reduced-motion, per html's scroll-behavior).
 * Anchors (#…), new tabs, downloads and modified clicks are left alone; back/forward keep the browser's restore.
 * Rendered inside <Suspense> (usePathname waits for the request on dynamic routes).
 */
export function ScrollToTopOnNavigation() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      if (a.getAttribute("href")?.startsWith("#")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.hash) return;

      const target = url.pathname + url.search;
      if (target === here()) {
        if (location.hash) history.replaceState(history.state, "", target); // drop a leftover #fragment
        window.scrollTo({ top: 0 });
      } else {
        pendingTop = target;
      }
    };
    const onPopState = () => {
      pendingTop = null;
    };
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  // Runs after the new page has committed (and after Next's own scroll handling, which happens in layout effects).
  useEffect(() => {
    if (!pendingTop || pendingTop !== here()) return;
    pendingTop = null;
    window.scrollTo({ top: 0, behavior: "instant" });
    // Once more after layout settles (images, fonts, sticky sections).
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
  }, [pathname]);

  return null;
}
