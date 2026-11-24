"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { safeReturnPath } from "@/hooks/useAuth";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "@/lib/validation/auth";
import type { DemoAccount } from "@/store/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleButton, GoogleCallbackError, LoginForm, OrDivider, RegisterForm, googleSignInAvailable } from "@/components/auth/AuthForms";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { FormNotice, PasswordField, SubmitButton, TextField, fakeLatency } from "@/components/ui/form";

const t = sq.auth;

/** Post-login destination: ?kthehu=/path (read at submit time, so the page stays static). */
function useReturnNavigation() {
  const router = useRouter();
  return () => {
    const next = new URLSearchParams(window.location.search).get("kthehu");
    router.replace(safeReturnPath(next));
  };
}

function SwitchLink({ text, label, href }: { text: string; label: string; href: string }) {
  const router = useRouter();
  return (
    <p className="mt-8 text-center text-[0.875rem]">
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

export function LoginPage({ demo }: { demo: DemoAccount }) {
  const done = useReturnNavigation();
  return (
    <AuthCard title={t.login.title} intro={t.login.intro}>
      <GoogleCallbackError />
      {googleSignInAvailable && (
        <>
          <GoogleButton demo={demo} onSuccess={done} />
          <div className="my-7">
            <OrDivider />
          </div>
        </>
      )}
      <LoginForm demo={demo} onSuccess={done} />
      <SwitchLink text={t.login.noAccount} label={t.login.toRegister} href={routes.register} />
    </AuthCard>
  );
}

export function RegisterPage({ demo }: { demo: DemoAccount }) {
  const done = useReturnNavigation();
  return (
    <AuthCard title={t.register.title} intro={t.register.intro} wide>
      {googleSignInAvailable && (
        <>
          <GoogleButton demo={demo} onSuccess={done} />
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
  const [sent, setSent] = useState(false);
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
          onSubmit={handleSubmit(async () => {
            // Milestone 2: supabase.auth.resetPasswordForEmail(). Same message whether or not the account exists.
            await fakeLatency();
            setSent(true);
          })}
        >
          <TextField label={t.fields.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <SubmitButton pending={isSubmitting} className="w-full">
            {t.forgot.submit}
          </SubmitButton>
          <p className="text-center">
            <Link href={routes.login} className="label link-underline text-[0.6875rem]">
              {t.forgot.back}
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}

export function ResetPasswordPage() {
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: "", confirmPassword: "" } });

  return (
    <AuthCard title={t.reset.title} intro={done ? undefined : t.reset.intro}>
      {done ? (
        <div className="space-y-8 text-center">
          <FormNotice>{t.reset.done}</FormNotice>
          <ButtonLink href={routes.login}>{t.reset.toLogin}</ButtonLink>
        </div>
      ) : (
        <form
          noValidate
          className="space-y-5"
          onSubmit={handleSubmit(async () => {
            // Milestone 2: exchange the recovery token from the URL, then supabase.auth.updateUser({ password }).
            await fakeLatency();
            setDone(true);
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
          <SubmitButton pending={isSubmitting} className="w-full">
            {t.reset.submit}
          </SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
