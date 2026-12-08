"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { RollText } from "@/components/ui/RollText";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/format";
import { emailLinkCallbackUrl } from "@/lib/auth/email-links";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { profileSchema, type ProfileInput } from "@/lib/validation/auth";
import { useAuthStore } from "@/store/auth";
import { useWishlistStore } from "@/store/wishlist";
import { AccountSection, markLeavingAccount } from "@/components/account/AccountShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormNotice, SubmitButton, TextField } from "@/components/ui/form";

const t = sq.account.profile;
const f = sq.auth.fields;

export function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const [notice, setNotice] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const [confirmWord, setConfirmWord] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);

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
    setNotice(null);
    try {
      await updateProfile({ firstName: data.firstName, lastName: data.lastName, phone: data.phone });
    } catch {
      return setNotice({ tone: "error", text: sq.auth.genericError });
    }

    // Email: Supabase sends confirmation links (to both addresses with "secure email change").
    // The new address is shown only once confirmed (profiles.email follows auth.users.email).
    const newEmail = data.email.trim().toLowerCase();
    if (newEmail !== user.email.toLowerCase()) {
      const supabase = getSupabaseBrowserClient();
      const result = await supabase?.auth.updateUser({ email: newEmail }, { emailRedirectTo: emailLinkCallbackUrl(routes.account) });
      reset({ ...data, email: user.email });
      if (!result || result.error) return setNotice({ tone: "error", text: sq.auth.genericError });
      return setNotice({ tone: "info", text: t.emailChangeSent(newEmail) });
    }

    reset(data);
    setNotice({ tone: "info", text: t.saved });
  };

  const deleteAccount = async () => {
    setDeleting(true);
    setDeleteFailed(false);
    const res = await fetch("/api/llogaria/fshi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: confirmWord }),
    }).catch(() => null);
    setConfirmOpen(false);
    if (!res?.ok) {
      setDeleting(false);
      setDeleteFailed(true);
      return;
    }
    // The server deleted the user and cleared the session cookies; clear this browser's caches too.
    markLeavingAccount();
    await getSupabaseBrowserClient()?.auth.signOut({ scope: "local" });
    useAuthStore.getState().clearAccount();
    useWishlistStore.getState().detachAccount();
    router.replace(routes.home);
    router.refresh();
  };

  const wordTyped = confirmWord.trim().toUpperCase() === t.deleteWord;

  return (
    <div className="space-y-16">
      <AccountSection title={t.title}>
        <p className="mb-6 text-[1.25rem] text-brand-mauve">{t.memberSince(formatDate(user.createdAt))}</p>
        <form onSubmit={handleSubmit(onSubmit)} onChange={() => setNotice(null)} noValidate className="max-w-xl space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label={f.firstName} autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
            <TextField label={f.lastName} autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
          </div>
          <TextField label={f.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <TextField label={f.phone} type="tel" autoComplete="tel" optional placeholder="+383 44 123 456" error={errors.phone?.message} {...register("phone")} />
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <SubmitButton pending={isSubmitting} disabled={isSubmitting || !isDirty}>
              {t.save}
            </SubmitButton>
            {notice && <FormNotice tone={notice.tone}>{notice.text}</FormNotice>}
          </div>
        </form>
      </AccountSection>

      <section aria-labelledby="danger-title" className="max-w-xl border border-brand-burgundy/20 p-6 sm:p-8">
        <h2 id="danger-title" className="text-[1.375rem]">
          {t.dangerTitle}
        </h2>
        <p className="mt-3 text-[1.25rem] leading-relaxed text-brand-mauve">{t.dangerBody}</p>
        <TextField
          wrapperClassName="mt-6"
          label={t.deleteWordLabel(t.deleteWord)}
          autoComplete="off"
          value={confirmWord}
          onChange={(e) => setConfirmWord(e.target.value)}
        />
        {deleteFailed && (
          <div className="mt-4">
            <FormNotice tone="error">{t.deleteFailed}</FormNotice>
          </div>
        )}
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={!wordTyped || deleting}
          className="group label mt-6 h-11 border border-brand-burgundy px-6 text-[0.8125rem] font-semibold transition-colors hover:bg-brand-burgundy hover:text-brand-cream disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-brand-burgundy"
        >
          <RollText text={t.dangerTitle} />
        </button>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title={t.deleteConfirmTitle}
        body={t.deleteConfirmBody}
        confirmLabel={t.deleteConfirm}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void deleteAccount()}
      />
    </div>
  );
}
