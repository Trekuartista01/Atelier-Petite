"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { usePathname } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PiStarFill, PiStarLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { reviewSchema, type ReviewInput } from "@/lib/validation/review";
import { useAuth } from "@/hooks/useAuth";
import { useAdminStore } from "@/store/admin";
import { FormNotice, SubmitButton, TextField, TextareaField, fakeLatency } from "@/components/ui/form";

const t = sq.reviews;

/** "Arta Krasniqi" → "Arta K." (public reviews never show full names). */
const publicName = (first: string, last: string) => `${first}${last ? ` ${last[0]}.` : ""}`.trim();

/**
 * Logged-in customers can review a product. Reviews go to the admin for approval (status "ne_pritje")
 * and appear publicly only once approved.
 */
export function ReviewForm({ productId }: { productId: string }) {
  const { user, status } = useAuth();
  const pathname = usePathname();
  const ratingId = useId();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput>({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 0, title: "", body: "" } });
  const rating = useWatch({ control, name: "rating" });

  if (status === "loading") return null;

  if (!user) {
    return (
      <p className="text-[0.9375rem] text-brand-mauve">
        {t.form.loginPrompt}{" "}
        <Link href={`${routes.login}?kthehu=${encodeURIComponent(`${pathname}#vleresimet`)}`} className="font-semibold text-brand-burgundy underline underline-offset-4">
          {t.form.login}
        </Link>
      </p>
    );
  }

  if (sent) return <FormNotice>{t.form.thanks}</FormNotice>;

  const onSubmit = async (data: ReviewInput) => {
    await fakeLatency();
    // Milestone 2: Server Action → insert into reviews (status "ne_pritje"); verified_purchase is computed in SQL.
    const admin = useAdminStore.getState();
    const verifiedPurchase = admin.orders.some((o) => o.userId === user.id && o.status !== "e_anuluar" && o.items.some((i) => i.productId === productId));
    admin.addReview({
      id: `rev-${crypto.randomUUID()}`,
      productId,
      userId: user.id,
      authorName: publicName(user.firstName, user.lastName),
      rating: data.rating,
      title: data.title || undefined,
      body: data.body,
      verifiedPurchase,
      status: "ne_pritje",
      createdAt: new Date().toISOString(),
    });
    reset();
    setSent(true);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-xl space-y-5">
      <h3 className="text-[1.25rem]">{t.form.title}</h3>
      <fieldset aria-describedby={errors.rating ? `${ratingId}-error` : undefined}>
        <legend className="mb-2 text-[0.8125rem]">{t.form.rating}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-brand-burgundy">
              <input
                type="radio"
                name={`${ratingId}-rating`}
                value={n}
                checked={rating === n}
                onChange={() => setValue("rating", n, { shouldValidate: true })}
                className="sr-only"
                aria-label={t.form.ratingOption(n)}
              />
              {rating >= n ? <PiStarFill className="h-7 w-7" aria-hidden /> : <PiStarLight className="h-7 w-7 opacity-60" aria-hidden />}
            </label>
          ))}
        </div>
        {errors.rating && (
          <p id={`${ratingId}-error`} role="alert" className="mt-1.5 text-[0.8125rem] text-brand-mauve">
            {errors.rating.message}
          </p>
        )}
      </fieldset>
      <TextField label={t.form.headline} optional error={errors.title?.message} {...register("title")} />
      <TextareaField label={t.form.body} hint={t.form.bodyHint} error={errors.body?.message} {...register("body")} />
      <SubmitButton pending={isSubmitting}>{t.form.submit}</SubmitButton>
    </form>
  );
}
