"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { COOKIE_SETTINGS_EVENT, useCookieConsent, type ConsentCategory } from "@/hooks/useCookieConsent";

const ease = [0.22, 1, 0.36, 1] as const;
const primaryBtn =
  "label h-11 bg-brand-burgundy px-5 font-semibold text-brand-cream transition-opacity duration-300 hover:opacity-90";
const secondaryBtn =
  "label h-11 border border-brand-burgundy px-5 font-semibold text-brand-burgundy transition-colors duration-300 hover:bg-brand-burgundy hover:text-brand-cream";

function Toggle({
  id,
  checked,
  disabled,
  onChange,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <label htmlFor={id} className="text-[0.9375rem]">
          {label}
        </label>
        <p id={`${id}-desc`} className="mt-1 text-[0.8125rem] leading-snug text-brand-mauve">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-desc`}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative mt-1 h-6 w-11 shrink-0 border transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${
          checked ? "border-brand-burgundy bg-brand-burgundy" : "border-brand-burgundy/40 bg-brand-cream"
        }`}
      >
        <span
          aria-hidden
          className={`absolute top-[3px] left-[3px] h-4 w-4 transition-transform duration-300 ease-[var(--ease-soft)] ${
            checked ? "translate-x-5 bg-brand-cream" : "translate-x-0 bg-brand-burgundy/60"
          }`}
        />
      </button>
    </div>
  );
}

export function CookieBanner() {
  const { consent, isReady, hasDecided, acceptAll, necessaryOnly, save } = useCookieConsent();
  const [reopened, setReopened] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [prefs, setPrefs] = useState<Record<ConsentCategory, boolean>>({ analytics: false, marketing: false });
  const titleId = useId();

  useEffect(() => {
    const open = () => {
      setPrefs({ analytics: consent?.analytics ?? false, marketing: consent?.marketing ?? false });
      setShowSettings(true);
      setReopened(true);
    };
    window.addEventListener(COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, open);
  }, [consent]);

  const visible = isReady && (!hasDecided || reopened);

  const finish = (action: () => void) => {
    action();
    setReopened(false);
    setShowSettings(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          role="region"
          aria-labelledby={titleId}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-burgundy/20 bg-brand-cream shadow-[0_-8px_30px_-12px] shadow-brand-burgundy/20 sm:inset-x-auto sm:bottom-6 sm:left-6 lg:left-14 sm:max-w-[26rem] sm:border"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.7, ease }}
        >
          <div className="max-h-[80vh] overflow-y-auto p-5 sm:p-7">
            <h2 id={titleId} className="eyebrow text-brand-mauve">
              {sq.cookies.title}
            </h2>
            <p className="mt-3 text-[0.9375rem] leading-relaxed">
              {sq.cookies.body}{" "}
              <Link href={routes.cookies} className="underline underline-offset-4 hover:no-underline">
                {sq.cookies.policyLink}
              </Link>
              .
            </p>

            {showSettings ? (
              <div className="mt-4">
                <div className="divide-y divide-brand-burgundy/10 border-y border-brand-burgundy/10">
                  <Toggle
                    id="consent-necessary"
                    checked
                    disabled
                    label={sq.cookies.categories.necessary.label}
                    description={sq.cookies.categories.necessary.description}
                  />
                  <Toggle
                    id="consent-analytics"
                    checked={prefs.analytics}
                    onChange={(v) => setPrefs((p) => ({ ...p, analytics: v }))}
                    label={sq.cookies.categories.analytics.label}
                    description={sq.cookies.categories.analytics.description}
                  />
                  <Toggle
                    id="consent-marketing"
                    checked={prefs.marketing}
                    onChange={(v) => setPrefs((p) => ({ ...p, marketing: v }))}
                    label={sq.cookies.categories.marketing.label}
                    description={sq.cookies.categories.marketing.description}
                  />
                </div>
                <div className="mt-5 grid gap-2">
                  <button type="button" className={secondaryBtn} onClick={() => finish(() => save(prefs))}>
                    {sq.cookies.save}
                  </button>
                  <button type="button" className={primaryBtn} onClick={() => finish(acceptAll)}>
                    {sq.cookies.acceptAll}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <div className="grid gap-2">
                  <button type="button" className={primaryBtn} onClick={() => finish(acceptAll)}>
                    {sq.cookies.acceptAll}
                  </button>
                  <button type="button" className={secondaryBtn} onClick={() => finish(necessaryOnly)}>
                    {sq.cookies.necessaryOnly}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="tap-target label link-underline mx-auto block text-[0.6875rem]"
                >
                  {sq.cookies.settings}
                </button>
              </div>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
