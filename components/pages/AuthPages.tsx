"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { safeReturnPath } from "@/lib/auth-redirect";
import { emailLinkCallbackUrl } from "@/lib/auth/email-links";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "@/lib/validation/auth";
import { resetPasswordAction, type ResetPasswordError } from "@/app/rivendos-fjalekalimin/actions";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthCallbackError, GoogleButton, LoginForm, OrDivider, RegisterForm, googleSignInAvailable } from "@/components/auth/AuthForms";
import { useCaptcha } from "@/components/auth/Turnstile";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { FormNotice, PasswordField, SubmitButton, TextField } from "@/components/ui/form";

const t = sq.auth;

/** Post-login destination: ?kthehu=/path (read at submit time, so the page stays static). */
function useReturnNavigation() {
  const router = useRouter();
  return () => {
    const next = new URLSearchParams(window.location.search).get("kthehu");
    router.replace(safeReturnPath(next));
    // Server components (account, admin) re-render with the new session cookies.
    router.refresh();
  };
}

function SwitchLink({ text, label, href }: { text: string; label: string; href: string }) {
  const router = useRouter();
  return (
    <p className="mt-8 text-center text-[1.25rem]">
      {text}{" "}
      <Link
        href={href}
        // Keep the return path when switching between login and register.
        onClick={(e) => {
          const q = window.location.search;
          if (q) {
            e.preventDefault();
            router.push(href + q);
          }
        }}
        className="font-semibold underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy"
      >
        {label}
      </Link>
    </p>
  );
}

/**
 * "Vazhdo si guest", above the sign-in options, only when the shopper was sent here from checkout. The cart
 * stays as it was.
 * useSearchParams (not window.location): on an in-app redirect this renders before the address bar updates.
 */
function GuestCheckoutInner() {
  const back = safeReturnPath(useSearchParams().get("kthehu"), "");
  if (back !== routes.checkout && !back.startsWith(`${routes.checkout}?`)) return null;
  return (
    <>
      <ButtonLink href={routes.guestCheckout(back)} variant="outline" className="w-full">
        {t.continueAsGuest}
      </ButtonLink>
      {googleSignInAvailable ? (
        <div className="h-4" />
      ) : (
        <div className="my-7">
          <OrDivider />
        </div>
      )}
    </>
  );
}

/** Suspense keeps the rest of the page static (search params are request-time). */
function GuestCheckout() {
  return (
    <Suspense fallback={null}>
      <GuestCheckoutInner />
    </Suspense>
  );
}

export function LoginPage() {
  const done = useReturnNavigation();
  return (
    <AuthCard title={t.login.title} intro={t.login.intro}>
      <AuthCallbackError />
      <GuestCheckout />
      {googleSignInAvailable && (
        <>
          <GoogleButton />
          <div className="my-7">
            <OrDivider />
          </div>
        </>
      )}
      <LoginForm onSuccess={done} />
      <SwitchLink text={t.login.noAccount} label={t.login.toRegister} href={routes.register} />
    </AuthCard>
  );
}

export function RegisterPage() {
  const done = useReturnNavigation();
  return (
    <AuthCard title={t.register.title} intro={t.register.intro} wide>
      <GuestCheckout />
      {googleSignInAvailable && (
        <>
          <GoogleButton />
          <div className="my-7">
            <OrDivider />
          </div>
        </>
      )}
      <RegisterForm onSuccess={done} />
      <SwitchLink text={t.register.hasAccount} label={t.register.toLogin} href={routes.login} />
    </AuthCard>
  );
}

export function ForgotPasswordPage() {
  const captcha = useCaptcha();
  const [sent, setSent] = useState(false);
  const [captchaError, setCaptchaError] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  return (
    <AuthCard title={t.forgot.title} intro={sent ? undefined : t.forgot.intro}>
      {sent ? (
        <div className="space-y-8 text-center">
          <FormNotice>{t.forgot.sent}</FormNotice>
          <ButtonLink href={routes.login} variant="outline">
            {t.forgot.back}
          </ButtonLink>
        </div>
      ) : (
        <form
          noValidate
          className="space-y-5"
          onSubmit={handleSubmit(async ({ email }) => {
            setCaptchaError(false);
            if (!captcha.ready) return setCaptchaError(true);
            const supabase = getSupabaseBrowserClient();
            const result = await supabase?.auth.resetPasswordForEmail(email, {
              redirectTo: emailLinkCallbackUrl(routes.resetPassword),
              ...captcha.options,
            });
            captcha.reset();
            if (result?.error?.code === "captcha_failed") return setCaptchaError(true);
            // Same message whether or not the account exists (and on any other error).
            setSent(true);
          })}
        >
          <TextField label={t.fields.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          {captcha.widget}
          {captchaError && <FormNotice tone="error">{t.captchaRequired}</FormNotice>}
          <SubmitButton pending={isSubmitting} className="w-full">
            {t.forgot.submit}
          </SubmitButton>
          <p className="text-center">
            <Link href={routes.login} className="label link-underline text-[0.8125rem]">
              {t.forgot.back}
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}

const resetErrors: Record<Exclude<ResetPasswordError, "weak" | "same">, string> = {
  invalid: t.genericError,
  expired: t.reset.expired,
  tooMany: t.tooManyAttempts,
  generic: t.genericError,
};

/** Shown on /rivendos-fjalekalimin without a valid recovery session (link used, expired or opened directly). */
export function ResetPasswordUnavailable() {
  return (
    <AuthCard title={t.reset.title}>
      <div className="space-y-8 text-center">
        <FormNotice tone="error">{t.reset.expired}</FormNotice>
        <ButtonLink href={routes.forgotPassword}>{t.reset.newLink}</ButtonLink>
      </div>
    </AuthCard>
  );
}

/** New password inside a recovery session. On success the server action redirects to the account. */
export function ResetPasswordPage() {
  const [formError, setFormError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: "", confirmPassword: "" } });

  if (expired) return <ResetPasswordUnavailable />;

  return (
    <AuthCard title={t.reset.title} intro={t.reset.intro}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={handleSubmit(async (data) => {
          setFormError(null);
          const result = await resetPasswordAction(data);
          if (!result) return;
          if (result.error === "weak") return setError("password", { message: t.reset.weak });
          if (result.error === "same") return setError("password", { message: t.reset.same });
          if (result.error === "expired") return setExpired(true);
          setFormError(resetErrors[result.error]);
        })}
      >
        <PasswordField
          label={t.fields.newPassword}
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
        {formError && <FormNotice tone="error">{formError}</FormNotice>}
        <SubmitButton pending={isSubmitting} className="w-full">
          {t.reset.submit}
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
