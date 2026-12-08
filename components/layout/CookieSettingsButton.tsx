"use client";

import { sq } from "@/content/sq";
import { openCookieSettings } from "@/hooks/useCookieConsent";
import { RollText } from "@/components/ui/RollText";

/** `roll`: CTA-style use (with buttonClasses); the footer link stays plain. */
export function CookieSettingsButton({ className = "", roll = false }: { className?: string; roll?: boolean }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      {roll ? <RollText text={sq.cookies.manage} /> : sq.cookies.manage}
    </button>
  );
}
