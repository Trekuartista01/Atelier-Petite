"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";

/*
 * Cloudflare Turnstile (CAPTCHA) for the login, register and forgot-password forms.
 * Only active when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; without it the forms work without CAPTCHA.
 * The token goes to Supabase as options.captchaToken; Supabase verifies it with the secret key
 * (Authentication → Attack Protection). A token is single-use: reset the widget after each attempt.
 */

export const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const captchaEnabled = Boolean(turnstileSiteKey);

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export type TurnstileHandle = { reset: () => void };

function TurnstileWidget({ onToken, ref }: { onToken: (token: string | null) => void; ref?: React.Ref<TurnstileHandle> }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  });

  useImperativeHandle(ref, () => ({
    reset: () => {
      onTokenRef.current(null);
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !container.current) return;
        widgetId.current = api.render(container.current, {
          sitekey: turnstileSiteKey,
          language: "sq",
          theme: "light",
          callback: (token: string) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(null),
          "error-callback": () => onTokenRef.current(null),
        });
      })
      .catch(() => onTokenRef.current(null));
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  return <div ref={container} className="flex min-h-[65px] justify-center" />;
}

/**
 * CAPTCHA state for one form. `widget` is null when CAPTCHA is off; `options` is spread into the
 * Supabase call's options; call `reset()` after every submit (tokens are single-use).
 */
export function useCaptcha() {
  const [token, setToken] = useState<string | null>(null);
  const ref = useRef<TurnstileHandle>(null);
  return {
    ready: !captchaEnabled || token !== null,
    widget: captchaEnabled ? <TurnstileWidget ref={ref} onToken={setToken} /> : null,
    options: token ? { captchaToken: token } : {},
    reset: () => ref.current?.reset(),
  };
}
