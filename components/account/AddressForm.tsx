"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sq } from "@/content/sq";
import { KOSOVO_CITIES } from "@/lib/cities";
import { addressSchema, type AddressInput } from "@/lib/validation/address";
import type { Address } from "@/types/shop";
import { CheckboxField, FormNotice, SelectField, SubmitButton, TextField, TextareaField } from "@/components/ui/form";

const f = sq.account.addresses.fields;

const isKosovoCity = (c: string): c is AddressInput["city"] => (KOSOVO_CITIES as readonly string[]).includes(c);

/** Stored address → form values (unknown cities fall back to "please choose"). */
export function toAddressInput(a: Address): Partial<AddressInput> {
  return {
    fullName: a.fullName,
    phone: a.phone,
    city: isKosovoCity(a.city) ? a.city : undefined,
    street: a.street,
    postalCode: a.postalCode ?? "",
    notes: a.notes ?? "",
    isDefault: a.isDefault,
  };
}

interface AddressFormProps {
  initial?: Partial<AddressInput>;
  submitLabel?: string;
  /** Saves the address (server). A rejected promise shows a generic error in the form. */
  onSubmit: (data: AddressInput) => void | Promise<void>;
  onCancel?: () => void;
  /** Hide the "make default" checkbox (e.g. first address, which is default anyway). */
  hideDefault?: boolean;
}

/** Kosovo shipping address form. Used in the account address book and at checkout. */
export function AddressForm({ initial, submitLabel = sq.account.addresses.save, onSubmit, onCancel, hideDefault }: AddressFormProps) {
  const [failed, setFailed] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      city: undefined,
      street: "",
      postalCode: "",
      notes: "",
      isDefault: false,
      ...initial,
    },
  });

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (data) => {
        setFailed(false);
        try {
          await onSubmit(data);
        } catch {
          setFailed(true);
        }
      })}
    >
      <TextField label={f.fullName} autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
      <TextField label={f.phone} type="tel" autoComplete="tel" placeholder="+383 44 123 456" error={errors.phone?.message} {...register("phone")} />
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_9rem]">
        <SelectField
          label={f.city}
          options={KOSOVO_CITIES}
          placeholder={f.cityPlaceholder}
          autoComplete="address-level2"
          defaultValue=""
          error={errors.city?.message}
          {...register("city")}
        />
        <TextField label={f.postalCode} inputMode="numeric" autoComplete="postal-code" optional error={errors.postalCode?.message} {...register("postalCode")} />
      </div>
      <TextField label={f.street} autoComplete="street-address" hint={f.streetHint} error={errors.street?.message} {...register("street")} />
      <TextareaField label={f.notes} optional rows={3} error={errors.notes?.message} {...register("notes")} />
      {!hideDefault && <CheckboxField label={sq.account.addresses.makeDefault} {...register("isDefault")} />}
      {failed && <FormNotice tone="error">{sq.auth.genericError}</FormNotice>}
      <div className="flex flex-wrap gap-3 pt-2">
        <SubmitButton pending={isSubmitting}>{submitLabel}</SubmitButton>
        {onCancel && (
          <button type="button" onClick={onCancel} className="label h-12 px-6 text-[0.8125rem] font-semibold underline-offset-4 hover:underline">
            {sq.common.cancel}
          </button>
        )}
      </div>
    </form>
  );
}
