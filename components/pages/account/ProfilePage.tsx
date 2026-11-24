"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { formatDate } from "@/lib/format";
import { profileSchema, type ProfileInput } from "@/lib/validation/auth";
import { useAuthStore } from "@/store/auth";
import { useWishlistStore } from "@/store/wishlist";
import { AccountSection, leaveAccount } from "@/components/account/AccountShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormNotice, SubmitButton, TextField, fakeLatency } from "@/components/ui/form";

const t = sq.account.profile;
const f = sq.auth.fields;

export function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const clearWishlist = useWishlistStore((s) => s.clear);
  const [saved, setSaved] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    values: user ? { firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone ?? "" } : undefined,
  });

  if (!user) return null;

  const onSubmit = async (data: ProfileInput) => {
    await fakeLatency();
    updateProfile({ ...data, phone: data.phone || undefined });
    reset(data);
    setSaved(true);
  };

  return (
    <div className="space-y-16">
      <AccountSection title={t.title}>
        <p className="mb-6 text-[0.8125rem] text-brand-mauve">{t.memberSince(formatDate(user.createdAt))}</p>
        <form onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)} noValidate className="max-w-xl space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label={f.firstName} autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
            <TextField label={f.lastName} autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
          </div>
          <TextField label={f.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <TextField label={f.phone} type="tel" autoComplete="tel" optional placeholder="+383 44 123 456" error={errors.phone?.message} {...register("phone")} />
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <SubmitButton pending={isSubmitting} disabled={!isDirty}>
              {t.save}
            </SubmitButton>
            {saved && <FormNotice>{t.saved}</FormNotice>}
          </div>
        </form>
      </AccountSection>

      <section aria-labelledby="danger-title" className="max-w-xl border border-brand-burgundy/20 p-6 sm:p-8">
        <h2 id="danger-title" className="text-xl">
          {t.dangerTitle}
        </h2>
        <p className="mt-3 text-[0.875rem] leading-relaxed text-brand-mauve">{t.dangerBody}</p>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="label mt-6 h-11 border border-brand-burgundy px-6 text-[0.6875rem] font-semibold transition-colors hover:bg-brand-burgundy hover:text-brand-cream"
        >
          {t.dangerTitle}
        </button>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title={t.deleteConfirmTitle}
        body={t.deleteConfirmBody}
        confirmLabel={t.deleteConfirm}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          // Milestone 2: server action that deletes the Supabase user + personal data.
          setConfirmOpen(false);
          leaveAccount(router, () => {
            clearWishlist();
            deleteAccount();
          });
        }}
      />
    </div>
  );
}
