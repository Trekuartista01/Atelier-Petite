"use client";

import { useEffect } from "react";

const here = () => location.pathname + location.search;

/** Until when (ms timestamp) the page is held at the top after a navigation; 0 when not holding. */
let holdUntil = 0;
/** pathname + search of the page an in-site link click is opening, until the router writes it to history. */
let clickedTarget: string | null = null;

const HOLD_MS = 1500;

function toTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

/** Jump to the top now, and keep it there while the new page streams in (loading skeleton → content, images, Next's
 * own scroll-into-view of the new segment), until HOLD_MS have passed or the shopper scrolls themselves. */
function startAtTop() {
  toTop();
  holdUntil = performance.now() + HOLD_MS;
  const tick = () => {
    if (!holdUntil) return;
    if (performance.now() > holdUntil) return void (holdUntil = 0);
    if (window.scrollY !== 0) toTop();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Every navigation inside the site opens the destination at the very top: links, buttons that navigate in code
 * (placing an order, signing in, redirects to the sign-in page…), and links to the page you are already on.
 *  - The router writes each navigation to history, so pushState/replaceState is the one place that sees them all.
 *    A new pathname always starts at the top. A change of only ?query starts at the top when a link was clicked;
 *    filter/sort updates in the shop (router.replace with scroll: false) keep their place.
 *  - Clicking a link to the page you are on ("Ballina" on the homepage, the logo) jumps straight back to the top.
 * Left alone: anchors (#…), new tabs, downloads, modified clicks, and back/forward (the browser restores the position).
 */
export function ScrollToTopOnNavigation() {
  useEffect(() => {
    const stopHolding = () => {
      holdUntil = 0;
    };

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
        startAtTop();
      } else {
        clickedTarget = target;
      }
    };

    const patch = (method: "pushState" | "replaceState") => {
      const original = history[method];
      const patched: History["pushState"] = function (this: History, data, unused, url) {
        const before = location.pathname;
        const beforeFull = here();
        original.call(this, data, unused, url);
        if (url == null) return;
        const next = new URL(String(url), location.href);
        if (next.hash) return;
        const target = next.pathname + next.search;
        const clicked = clickedTarget === target;
        if (clicked) clickedTarget = null;
        if (next.pathname !== before || (clicked && target !== beforeFull)) startAtTop();
      };
      history[method] = patched;
      return () => {
        if (history[method] === patched) history[method] = original;
      };
    };
    const unpatchPush = patch("pushState");
    const unpatchReplace = patch("replaceState");

    const onPopState = () => {
      clickedTarget = null;
      stopHolding();
    };

    // capture: seen even if a component stops the click from bubbling
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    // The shopper scrolling, tapping or typing takes over from the hold (e.g. checkout steps scroll themselves).
    const userInput = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    for (const type of userInput) window.addEventListener(type, stopHolding, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      for (const type of userInput) window.removeEventListener(type, stopHolding);
      unpatchPush();
      unpatchReplace();
    };
  }, []);

  return null;
}
