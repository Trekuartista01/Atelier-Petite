"use client";

import { useId, useRef, useState } from "react";
import { sq } from "@/content/sq";
import type { DemoAccount } from "@/store/auth";
import { Bow } from "@/components/brand/Logo";
import { GoogleButton, LoginForm, OrDivider, RegisterForm, googleSignInAvailable } from "@/components/auth/AuthForms";

const t = sq.checkout.authGate;
const tabs = [
  { id: "login", label: t.loginTab },
  { id: "register", label: t.registerTab },
] as const;
type Tab = (typeof tabs)[number]["id"];

/** Logged-out step of /pagesa: login / register tabs + Google. Signing in reveals the checkout steps in place. */
export function CheckoutAuthGate({ demo, onSuccess }: { demo: DemoAccount; onSuccess: () => void }) {
  const [tab, setTab] = useState<Tab>("login");
  const baseId = useId();
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ login: null, register: null });

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next: Tab = tab === "login" ? "register" : "login";
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section aria-labelledby={`${baseId}-title`} className="mx-auto max-w-[34rem] lg:mx-0">
      <Bow className="h-6 w-auto fill-brand-rose" />
      <h2 id={`${baseId}-title`} className="mt-5 text-[1.75rem] leading-tight lg:text-[2.25rem]">
        {t.title}
      </h2>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-brand-mauve">{t.body}</p>

      {googleSignInAvailable ? (
        <>
          <div className="mt-8">
            {/* After Google, come back to this checkout (keeps e.g. ?menyra=para-ne-dore). */}
            <GoogleButton demo={demo} onSuccess={onSuccess} returnTo={() => window.location.pathname + window.location.search} />
          </div>
          <div className="my-7">
            <OrDivider />
          </div>
        </>
      ) : (
        <div className="mt-8" />
      )}

      <div role="tablist" aria-label={t.title} className="grid grid-cols-2 border-b border-brand-burgundy/15" onKeyDown={onKeyDown}>
        {tabs.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(item.id)}
              className={`label -mb-px border-b-2 py-3.5 text-[0.75rem] transition-colors ${
                selected ? "border-brand-burgundy font-semibold" : "border-transparent text-brand-burgundy/60 hover:text-brand-burgundy"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tabs.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          aria-labelledby={`${baseId}-tab-${item.id}`}
          hidden={tab !== item.id}
          className="pt-8"
        >
          {tab === item.id && (item.id === "login" ? <LoginForm demo={demo} onSuccess={onSuccess} /> : <RegisterForm onSuccess={onSuccess} />)}
        </div>
      ))}
    </section>
  );
}
