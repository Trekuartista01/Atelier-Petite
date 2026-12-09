"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { safeReturnPath } from "@/lib/auth-redirect";
import { emailLinkCallbackUrl } from "@/lib/auth/email-links";
import { AUTH_CALLBACK_PATH, isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from "@/lib/validation/auth";
import { CheckboxField, FormNotice, PasswordField, SubmitButton, TextField } from "@/components/ui/form";
import { useCaptcha } from "./Turnstile";

const t = sq.auth;

/** Where to return after signing in: ?kthehu= on the auth pages (validated), else the account. */
const defaultReturnTo = () => safeReturnPath(new URLSearchParams(window.location.search).get("kthehu"));

interface AuthFormProps {
  /** Called after a successful sign-in (navigate, advance checkout…). */
  onSuccess: () => void;
  /** Where email links (confirmation) should bring the shopper back to. */
  returnTo?: () => string;
}

type LoginError = "invalid" | "unconfirmed" | "captcha" | "tooMany" | "generic";

/** Supabase Auth rate limits (Auth → Rate Limits): over_request_rate_limit, over_email_send_rate_limit, … */
const isRateLimited = (code?: string) => Boolean(code?.startsWith("over_"));

export function LoginForm({ onSuccess, returnTo = defaultReturnTo }: AuthFormProps) {
  const captcha = useCaptcha();
  const [error, setError] = useState<LoginError | null>(null);
  const [resend, setResend] = useState<"idle" | "sending" | "sent">("idle");
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = async ({ email, password }: LoginInput) => {
    setError(null);
    setResend("idle");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setError("generic");
    if (!captcha.ready) return setError("captcha");

    const { error } = await supabase.auth.signInWithPassword({ email, password, options: captcha.options });
    captcha.reset();
    if (!error) return onSuccess();

    // One generic message for a wrong email OR password: never reveal whether an account exists.
    // "Not confirmed" is only returned after the password matched, so it reveals nothing to a stranger.
    if (error.code === "invalid_credentials") setError("invalid");
    else if (error.code === "email_not_confirmed") setError("unconfirmed");
    else if (error.code === "captcha_failed") setError("captcha");
    else if (isRateLimited(error.code)) setError("tooMany");
    else setError("generic");
  };

  const resendConfirmation = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    if (!captcha.ready) return setError("captcha");
    setResend("sending");
    await supabase.auth.resend({
      type: "signup",
      email: getValues("email").trim(),
      options: { emailRedirectTo: emailLinkCallbackUrl(returnTo()), ...captcha.options },
    });
    captcha.reset();
    setResend("sent");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <TextField label={t.fields.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <PasswordField label={t.fields.password} autoComplete="current-password" error={errors.password?.message} {...register("password")} />
      <div className="flex justify-end">
        <Link href={routes.forgotPassword} className="tap-target text-[1.25rem] underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy">
          {t.login.forgot}
        </Link>
      </div>
      {captcha.widget}
      {error && (
        <FormNotice tone="error">
          {error === "invalid" ? t.login.invalid : error === "unconfirmed" ? t.login.unconfirmed : error === "captcha" ? t.captchaRequired : error === "tooMany" ? t.tooManyAttempts : t.genericError}
        </FormNotice>
      )}
      {error === "unconfirmed" &&
        (resend === "sent" ? (
          <FormNotice>{t.login.resent}</FormNotice>
        ) : (
          <button
            type="button"
            onClick={resendConfirmation}
            disabled={resend === "sending"}
            className="text-[1.25rem] underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy disabled:opacity-60"
          >
            {t.login.resend}
          </button>
        ))}
      <SubmitButton pending={isSubmitting} className="w-full">
        {t.login.submit}
      </SubmitButton>
    </form>
  );
}

export function RegisterForm({ onSuccess, returnTo = defaultReturnTo }: AuthFormProps) {
  const captcha = useCaptcha();
  const [error, setError] = useState<"captcha" | "tooMany" | "generic" | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  /** The email already belongs to an account (e.g. one made with Google): no new account, no email is sent. */
  const [existing, setExisting] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", password: "", confirmPassword: "", acceptTerms: false },
  });

  const onSubmit = async (data: RegisterInput) => {
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setError("generic");
    if (!captcha.ready) return setError("captcha");

    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        // Read by the handle_new_user trigger. Never put role (or anything used for permissions) here:
        // user_metadata is editable by the user.
        // terms_accepted_at: when the shopper ticked "Pranoj kushtet…", kept on the account as a record of consent.
        data: { first_name: data.firstName, last_name: data.lastName, phone: data.phone || null, terms_accepted_at: new Date().toISOString() },
        emailRedirectTo: emailLinkCallbackUrl(returnTo()),
        ...captcha.options,
      },
    });
    captcha.reset();

    if (error) {
      if (error.code === "captcha_failed") return setError("captcha");
      if (isRateLimited(error.code)) return setError("tooMany");
      if (error.code === "weak_password") return setFieldError("password", { message: t.reset.weak });
      if (error.code === "user_already_exists" || error.code === "email_exists") return setExisting(data.email);
      return setError("generic");
    }
    // An email that already has a confirmed account: Supabase creates nothing and sends no email, and answers with a
    // stand-in user that has no identities. Say so, instead of "check your email" for an email that never comes.
    if (result?.user && (result.user.identities?.length ?? 0) === 0) return setExisting(data.email);
    // Email confirmation switched off in Supabase: signed in straight away.
    if (result?.session) return onSuccess();
    setSentTo(data.email);
  };

  if (existing) {
    return (
      <div className="space-y-5 text-center" role="status">
        <h2 className="text-[1.5rem]">{t.register.existsTitle}</h2>
        <p className="text-[1.25rem] leading-relaxed text-brand-mauve">{t.register.exists(existing)}</p>
        <div className="flex flex-col items-center gap-3 pt-1">
          <Link href={routes.forgotPassword} className="label link-underline tap-target text-[0.8125rem] font-semibold">
            {t.register.existsForgot}
          </Link>
          <Link href={routes.login} className="label link-underline tap-target text-[0.8125rem] text-brand-mauve">
            {t.register.existsLogin}
          </Link>
        </div>
      </div>
    );
  }

  if (sentTo) {
    return (
      <div className="space-y-3 text-center" role="status">
        <h2 className="text-[1.5rem]">{t.register.checkEmailTitle}</h2>
        <p className="text-[1.25rem] leading-relaxed text-brand-mauve">{t.register.checkEmail(sentTo)}</p>
      </div>
    );
  }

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
        <CheckboxField
          label={
            <>
              {t.register.terms.before}{" "}
              <Link href={routes.terms} target="_blank" className="underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy">
                {t.register.terms.termsLink}
              </Link>{" "}
              {t.register.terms.middle}{" "}
              <Link href={routes.privacy} target="_blank" className="underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy">
                {t.register.terms.privacyLink}
              </Link>
            </>
          }
          error={errors.acceptTerms?.message}
          {...register("acceptTerms")}
        />
      </div>
      {captcha.widget}
      {error && <FormNotice tone="error">{error === "captcha" ? t.captchaRequired : error === "tooMany" ? t.tooManyAttempts : t.genericError}</FormNotice>}
      <SubmitButton pending={isSubmitting} className="w-full">
        {t.register.submit}
      </SubmitButton>
    </form>
  );
}

/** Google sign-in is offered only when Supabase is configured. */
export const googleSignInAvailable = isSupabaseConfigured;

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

/** "Vazhdo me Google": real Google OAuth, back through /auth/callback to `returnTo`. */
export function GoogleButton({ returnTo = defaultReturnTo }: { returnTo?: () => string }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!googleSignInAvailable) return null;

  const start = async () => {
    setFailed(false);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setFailed(true);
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
        className="label flex h-12 w-full items-center justify-center gap-3 border border-brand-burgundy/30 text-[0.875rem] font-semibold transition-colors duration-300 hover:border-brand-burgundy disabled:cursor-wait disabled:opacity-70"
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

/** Shows the callback's failures on the login page: ?gabim=google (OAuth) or ?gabim=lidhja (email link). */
function AuthCallbackErrorInner() {
  const code = useSearchParams().get("gabim");
  if (code !== "google" && code !== "lidhja") return null;
  return (
    <div className="mb-6">
      <FormNotice tone="error">{code === "google" ? t.googleError : t.login.linkInvalid}</FormNotice>
    </div>
  );
}

export function AuthCallbackError() {
  return (
    <Suspense fallback={null}>
      <AuthCallbackErrorInner />
    </Suspense>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-4 text-[1rem] text-brand-mauve" aria-hidden>
      <span className="h-px flex-1 bg-brand-burgundy/15" />
      {t.or}
      <span className="h-px flex-1 bg-brand-burgundy/15" />
    </div>
  );
}
