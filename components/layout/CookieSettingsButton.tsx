"use client";

import { sq } from "@/content/sq";
import { openCookieSettings } from "@/hooks/useCookieConsent";

export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      {sq.cookies.manage}
    </button>
  );
}
