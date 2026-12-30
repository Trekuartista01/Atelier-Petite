"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useCookieConsent } from "@/hooks/useCookieConsent";
import { META_PIXEL_ID, setPixelState } from "@/lib/analytics/meta-pixel";

/** Meta's base snippet, as a function (no inline <script> string). */
function loadPixel(id: string) {
  if (window.fbq) return;
  type Q = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[][]; loaded?: boolean; version?: string; push?: unknown };
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Q;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  window.fbq = fbq;
  window._fbq ??= fbq; // as in Meta's snippet; without it fbevents.js reports a second pixel
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  fbq("init", id);
}

/**
 * Loads the Meta Pixel only after MARKETING consent, then tracks a PageView on every route change.
 * Withdrawing consent revokes it for the rest of the visit. Mounted once in the root layout.
 */
export function MetaPixel() {
  const { consent } = useCookieConsent();
  const pathname = usePathname();
  // Never track the admin CMS.
  const allowed = Boolean(META_PIXEL_ID && consent?.marketing && !pathname?.startsWith("/admin"));
  const loaded = useRef(false);

  useEffect(() => {
    if (allowed) {
      loadPixel(META_PIXEL_ID);
      if (loaded.current) window.fbq?.("consent", "grant");
      loaded.current = true;
    } else if (loaded.current) {
      window.fbq?.("consent", "revoke");
    }
  }, [allowed]);

  useEffect(() => {
    if (allowed) window.fbq?.("track", "PageView");
  }, [allowed, pathname]);

  // After PageView: send (or discard) what the page tracked before the pixel was ready.
  useEffect(() => {
    setPixelState(allowed ? "on" : consent ? "off" : "waiting");
  }, [allowed, consent]);

  return null;
}
