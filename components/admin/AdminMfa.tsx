"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSignOut } from "@/hooks/useAuth";
import { LogoHorizontal } from "@/components/brand/Logo";
import { FormNotice, SubmitButton, TextField } from "@/components/ui/form";

const t = sq.admin.mfa;

type State =
  | { step: "loading" }
  | { step: "error" }
  | { step: "enroll"; factorId: string; qr: string; secret: string }
  | { step: "verify"; factorId: string };

/**
 * Admin TOTP second factor. First visit: enrol (QR + secret) and verify. Later visits: verify only.
 * A successful verify upgrades the session to aal2 (cookies updated by the browser client), then the
 * server-side requireAdmin() lets the admin into the panel.
 */
export function AdminMfa() {
  const router = useRouter();
  const signOut = useSignOut();
  const [state, setState] = useState<State>({ step: "loading" });
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // Enrolment creates a factor on the server: run once, even under StrictMode's double effect.
    if (started.current) return;
    started.current = true;

    void (async () => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return setState({ step: "error" });
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) return setState({ step: "error" });

      const verified = data.totp.find((f) => f.status === "verified");
      if (verified) return setState({ step: "verify", factorId: verified.id });

      // Drop half-finished enrolments (page closed before the code was entered), then start fresh.
      for (const f of data.all.filter((f) => f.factor_type === "totp" && f.status === "unverified")) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const enrolled = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Atelier Petite" });
      if (enrolled.error) return setState({ step: "error" });
      setState({ step: "enroll", factorId: enrolled.data.id, qr: enrolled.data.totp.qr_code, secret: enrolled.data.totp.secret });
    })();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || (state.step !== "enroll" && state.step !== "verify")) return;
    setPending(true);
    setInvalid(false);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: state.factorId, code: code.trim() });
    if (error) {
      setPending(false);
      setInvalid(true);
      return;
    }
    router.replace(routes.admin.dashboard);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16 lg:py-24">
      <LogoHorizontal className="mx-auto h-10 w-auto" />
      <h1 className="mt-10 text-center text-[1.75rem]">{state.step === "enroll" ? t.enrollTitle : t.verifyTitle}</h1>

      {state.step === "loading" && (
        <p className="mt-6 text-center text-sm text-brand-mauve" aria-busy="true">
          {t.loading}
        </p>
      )}

      {state.step === "error" && (
        <div className="mt-6">
          <FormNotice tone="error">{t.loadError}</FormNotice>
        </div>
      )}

      {(state.step === "enroll" || state.step === "verify") && (
        <>
          <p className="mt-3 text-center text-[0.9375rem] leading-relaxed text-brand-mauve">
            {state.step === "enroll" ? t.enrollIntro : t.verifyIntro}
          </p>

          {state.step === "enroll" && (
            <div className="mt-8 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG data URL from Supabase */}
              <img src={state.qr} alt={t.qrAlt} width={200} height={200} className="mx-auto bg-white p-3" />
              <p className="mt-5 text-[0.8125rem] text-brand-mauve">{t.secretLabel}</p>
              <code className="mt-2 block font-mono text-[0.8125rem] break-all select-all">{state.secret}</code>
            </div>
          )}

          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            <TextField
              label={t.codeLabel}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              error={invalid ? t.invalid : undefined}
              autoFocus
            />
            <SubmitButton pending={pending} disabled={pending || code.length !== 6} className="w-full">
              {t.submit}
            </SubmitButton>
          </form>
        </>
      )}

      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={() => void signOut(routes.home)}
          className="text-[0.8125rem] underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy"
        >
          {t.signOut}
        </button>
      </div>
    </div>
  );
}
