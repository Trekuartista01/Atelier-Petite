"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { showDevTools } from "@/lib/dev";
import { safeReturnPath } from "@/lib/auth-redirect";
import { AUTH_CALLBACK_PATH, isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from "@/lib/validation/auth";
import { useAuthStore, type DemoAccount } from "@/store/auth";
import { CheckboxField, FormNotice, PasswordField, SubmitButton, TextField, fakeLatency } from "@/components/ui/form";

const t = sq.auth;

interface AuthFormProps {
  /** Mock login data (Milestone 1). */
  demo: DemoAccount;
  /** Called after a successful sign-in/registration (navigate, advance checkout…). */
  onSuccess: () => void;
}

export function LoginForm({ demo, onSuccess }: AuthFormProps) {
  const signIn = useAuthStore((s) => s.signIn);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = async ({ email }: LoginInput) => {
    await fakeLatency();
    // Milestone 2: supabase.auth.signInWithPassword(); show t.login.invalid on failure.
    signIn({ user: { ...demo.user, email }, addresses: demo.addresses });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <TextField label={t.fields.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <PasswordField label={t.fields.password} autoComplete="current-password" error={errors.password?.message} {...register("password")} />
      <div className="flex justify-end">
        <Link href={routes.forgotPassword} className="text-[0.8125rem] underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy">
          {t.login.forgot}
        </Link>
      </div>
      <SubmitButton pending={isSubmitting} className="w-full">
        {t.login.submit}
      </SubmitButton>
      <p className="text-center text-[0.75rem] text-brand-mauve">{t.demoNote}</p>
    </form>
  );
}

export function RegisterForm({ onSuccess }: Pick<AuthFormProps, "onSuccess">) {
  const signUp = useAuthStore((s) => s.signUp);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", password: "", confirmPassword: "", acceptTerms: false },
  });

  const onSubmit = async (data: RegisterInput) => {
    await fakeLatency();
    // Milestone 2: supabase.auth.signUp() + profile row.
    signUp({ email: data.email, firstName: data.firstName, lastName: data.lastName, phone: data.phone || undefined });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label={t.fields.firstName} autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
        <TextField label={t.fields.lastName} autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
      </div>
      <TextField label={t.fields.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label={t.fields.phone} type="tel" autoComplete="tel" optional placeholder="+383 44 123 456" error={errors.phone?.message} {...register("phone")} />
      <PasswordField
        label={t.fields.password}
        autoComplete="new-password"
        hint={t.fields.passwordHint}
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordField
        label={t.fields.confirmPassword}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <div className="space-y-3 pt-1">
        <CheckboxField label={t.register.terms} error={errors.acceptTerms?.message} {...register("acceptTerms")} />
      </div>
      <SubmitButton pending={isSubmitting} className="w-full">
        {t.register.submit}
      </SubmitButton>
    </form>
  );
}

/** Google sign-in is offered when Supabase is configured, or (demo fallback) when dev tools are on. */
export const googleSignInAvailable = isSupabaseConfigured || showDevTools;

/** Where to return after Google: ?kthehu= on the auth pages (validated), else the account. */
const defaultReturnTo = () => safeReturnPath(new URLSearchParams(window.location.search).get("kthehu"));

/** Google's multicolour "G" (brand guidelines require the official mark on sign-in buttons). */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/**
 * "Vazhdo me Google". With Supabase configured: real Google OAuth (redirects to Google, then back
 * through /auth/callback to `returnTo`). Without it, and only with dev tools on: signs in the demo account.
 */
export function GoogleButton({
  demo,
  onSuccess,
  returnTo = defaultReturnTo,
}: Partial<AuthFormProps> & { returnTo?: () => string }) {
  const signIn = useAuthStore((s) => s.signIn);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!googleSignInAvailable) return null;

  const start = async () => {
    setFailed(false);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      // Demo fallback (no Supabase keys yet).
      if (demo) signIn(demo);
      onSuccess?.();
      return;
    }
    setPending(true);
    const callback = new URL(AUTH_CALLBACK_PATH, window.location.origin);
    callback.searchParams.set("kthehu", returnTo());
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString(), queryParams: { prompt: "select_account" } },
    });
    // On success the browser is already leaving for Google; keep the pending state.
    if (error) {
      setPending(false);
      setFailed(true);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={start}
        disabled={pending}
        aria-busy={pending || undefined}
        className="label flex h-12 w-full items-center justify-center gap-3 border border-brand-burgundy/30 text-[0.75rem] font-semibold transition-colors duration-300 hover:border-brand-burgundy disabled:cursor-wait disabled:opacity-70"
      >
        <GoogleMark />
        {pending ? t.googleRedirecting : t.google}
      </button>
      {failed && (
        <div className="mt-3">
          <FormNotice tone="error">{t.googleError}</FormNotice>
        </div>
      )}
    </div>
  );
}

/** Shows the callback's ?gabim=google failure on the login page. */
function GoogleCallbackErrorInner() {
  const failed = useSearchParams().get("gabim") === "google";
  return failed ? (
    <div className="mb-6">
      <FormNotice tone="error">{t.googleError}</FormNotice>
    </div>
  ) : null;
}

export function GoogleCallbackError() {
  return (
    <Suspense fallback={null}>
      <GoogleCallbackErrorInner />
    </Suspense>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-4 text-[0.75rem] text-brand-mauve" aria-hidden>
      <span className="h-px flex-1 bg-brand-burgundy/15" />
      {t.or}
      <span className="h-px flex-1 bg-brand-burgundy/15" />
    </div>
  );
}
