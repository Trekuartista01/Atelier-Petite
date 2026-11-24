"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Cookie consent, stored in localStorage and shared across tabs.
 *
 * Gate third-party scripts on it later, e.g.:
 *   const { consent } = useCookieConsent();
 *   if (consent?.marketing) loadMetaPixel();
 *   if (consent?.analytics) loadAnalytics();
 */

export type ConsentCategory = "analytics" | "marketing";

export interface CookieConsent {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  /** Bump CONSENT_VERSION when the cookie policy changes to ask again. */
  version: number;
  updatedAt: string;
}

const STORAGE_KEY = "ap-cookie-consent";
const CONSENT_VERSION = 1;
const CHANGE_EVENT = "ap:cookie-consent-change";
const OPEN_SETTINGS_EVENT = "ap:cookie-consent-open-settings";

let cachedRaw: string | null | undefined;
let cachedValue: CookieConsent | null = null;

function read(): CookieConsent | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as CookieConsent) : null;
    cachedValue = parsed && parsed.version === CONSENT_VERSION ? parsed : null;
  } catch {
    cachedValue = null;
  }
  return cachedValue;
}

function write(prefs: Record<ConsentCategory, boolean>) {
  const value: CookieConsent = {
    necessary: true,
    analytics: prefs.analytics,
    marketing: prefs.marketing,
    version: CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked (private mode): the choice holds for this page view only.
    cachedRaw = JSON.stringify(value);
    cachedValue = value;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

/** `undefined` = not known yet (server / before hydration). */
export function useCookieConsent() {
  const consent = useSyncExternalStore<CookieConsent | null | undefined>(subscribe, read, () => undefined);

  const acceptAll = useCallback(() => write({ analytics: true, marketing: true }), []);
  const necessaryOnly = useCallback(() => write({ analytics: false, marketing: false }), []);
  const save = useCallback((prefs: Record<ConsentCategory, boolean>) => write(prefs), []);

  return {
    consent: consent ?? null,
    isReady: consent !== undefined,
    hasDecided: consent != null,
    acceptAll,
    necessaryOnly,
    save,
  };
}

/** Re-open the banner in settings mode (e.g. from the footer or the cookie policy page). */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

export const COOKIE_SETTINGS_EVENT = OPEN_SETTINGS_EVENT;
