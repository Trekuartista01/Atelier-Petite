"use client";

import { useState } from "react";
import { PiMapPinLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { shopConfig } from "@/lib/config";
import { useCookieConsent } from "@/hooks/useCookieConsent";

const t = sq.contact.map;
const query = encodeURIComponent(shopConfig.contact.mapQuery);
const embedUrl = `https://www.google.com/maps?q=${query}&output=embed`;
const openUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;

/**
 * Embedded Google map. Google sets third-party cookies, so the iframe loads only
 * after marketing consent or an explicit click; until then a calm placeholder shows.
 */
export function Map() {
  const { consent } = useCookieConsent();
  const [requested, setRequested] = useState(false);
  const show = requested || consent?.marketing === true;

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-blush sm:aspect-[16/9] lg:aspect-[21/8]">
      {show ? (
        <iframe
          src={embedUrl}
          title={t.iframeTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0 grayscale-[35%] sepia-[15%]"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <PiMapPinLight className="h-8 w-8 text-brand-mauve" aria-hidden />
          <p className="mt-4 text-[1.125rem]">{shopConfig.contact.address}</p>
          <p className="mt-3 max-w-xs text-[0.8125rem] leading-relaxed text-brand-mauve">{t.notice}</p>
          <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row">
            <button
              type="button"
              onClick={() => setRequested(true)}
              className="label h-11 border border-brand-burgundy px-6 font-semibold transition-colors duration-500 hover:bg-brand-burgundy hover:text-brand-cream"
            >
              {t.load}
            </button>
            <a href={openUrl} target="_blank" rel="noopener noreferrer" className="tap-target link-underline text-[0.875rem]">
              {t.open}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
