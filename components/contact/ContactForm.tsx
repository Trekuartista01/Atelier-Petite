"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { CONTACT_SUBJECTS, contactSchema, type ContactInput } from "@/lib/validation/contact";
import { CheckboxField, SelectField, SubmitButton, TextField, TextareaField, fakeLatency } from "@/components/ui/form";
import { Bow } from "@/components/brand/Logo";

const t = sq.contact.form;

const empty = { name: "", email: "", phone: "", orderNumber: "", message: "", consent: false } as const;

/** Contact form (UI only in Milestone 1: validates, simulates sending, shows a success state). */
export function ContactForm() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    // subject starts empty so the placeholder shows; zod rejects it until one is picked.
    defaultValues: { ...empty, subject: "" as ContactInput["subject"] },
  });

  const onSubmit = async () => {
    await fakeLatency();
    // Milestone 2: POST to the contact route (same contactSchema on the server).
    reset();
    setSent(true);
  };

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center border border-brand-burgundy/20 px-6 py-14 text-center">
        <Bow className="h-7 w-auto fill-brand-rose" />
        <h3 className="mt-5 text-[1.625rem] leading-tight">{t.success.title}</h3>
        <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-brand-mauve">{t.success.body}</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-8 text-[0.875rem] underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy"
        >
          {t.success.again}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <TextField label={t.name} autoComplete="name" error={errors.name?.message} {...register("name")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label={t.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <TextField label={t.phone} type="tel" autoComplete="tel" optional placeholder="+383 44 123 456" error={errors.phone?.message} {...register("phone")} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label={t.subject} options={CONTACT_SUBJECTS} placeholder={t.subjectPlaceholder} error={errors.subject?.message} {...register("subject")} />
        <TextField label={t.orderNumber} optional hint={t.orderNumberHint} error={errors.orderNumber?.message} {...register("orderNumber")} />
      </div>
      <TextareaField label={t.message} rows={6} error={errors.message?.message} {...register("message")} />
      <CheckboxField label={t.consent} error={errors.consent?.message} {...register("consent")} />
      <SubmitButton pending={isSubmitting} className="w-full sm:w-auto">
        {t.submit}
      </SubmitButton>
    </form>
  );
}
