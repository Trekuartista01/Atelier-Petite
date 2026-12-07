"use client";

import { useState } from "react";
import { PiPlusLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { useAuthStore } from "@/store/auth";
import type { Address } from "@/types/shop";
import { AccountSection } from "@/components/account/AccountShell";
import { AddressForm, toAddressInput } from "@/components/account/AddressForm";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Drawer } from "@/components/ui/Drawer";
import { FormNotice } from "@/components/ui/form";

const t = sq.account.addresses;

type Editing = { mode: "new" } | { mode: "edit"; address: Address } | null;

export function AddressesPage() {
  const addresses = useAuthStore((s) => s.addresses);
  const addAddress = useAuthStore((s) => s.addAddress);
  const updateAddress = useAuthStore((s) => s.updateAddress);
  const removeAddress = useAuthStore((s) => s.removeAddress);
  const setDefault = useAuthStore((s) => s.setDefaultAddress);
  const [editing, setEditing] = useState<Editing>(null);
  const [toDelete, setToDelete] = useState<Address | null>(null);
  const [failed, setFailed] = useState(false);

  // Default first.
  const sorted = [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  return (
    <AccountSection
      title={t.title}
      action={
        <button
          type="button"
          onClick={() => setEditing({ mode: "new" })}
          className="label inline-flex shrink-0 items-center gap-2 text-[0.6875rem] font-semibold"
          aria-haspopup="dialog"
        >
          <PiPlusLight className="h-4 w-4" aria-hidden />
          {t.add}
        </button>
      }
    >
      {failed && (
        <div className="mb-6">
          <FormNotice tone="error">{sq.auth.genericError}</FormNotice>
        </div>
      )}
      {sorted.length === 0 ? (
        <p className="py-6 text-[0.9375rem] text-brand-mauve">{t.empty}</p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {sorted.map((a) => (
            <li key={a.id} className={`flex flex-col border p-6 ${a.isDefault ? "border-brand-burgundy" : "border-brand-burgundy/20"}`}>
              <div className="flex items-start justify-between gap-4">
                <p className="text-[0.9375rem]">{a.fullName}</p>
                {a.isDefault && <span className="bg-brand-blush px-2.5 py-1 text-[0.625rem] tracking-[0.14em] uppercase">{t.default}</span>}
              </div>
              <address className="mt-3 flex-1 text-[0.875rem] leading-relaxed text-brand-burgundy/80 not-italic">
                {a.street}
                <br />
                {a.postalCode ? `${a.postalCode} ` : ""}
                {a.city}
                <br />
                {a.phone}
                {a.notes && <span className="mt-2 block text-[0.8125rem] text-brand-mauve">{a.notes}</span>}
              </address>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-brand-burgundy/10 pt-4">
                <button type="button" onClick={() => setEditing({ mode: "edit", address: a })} className="label link-underline text-[0.6875rem]">
                  {sq.common.edit}
                </button>
                {!a.isDefault && (
                  <button type="button" onClick={() => void setDefault(a.id).catch(() => setFailed(true))} className="label link-underline text-[0.6875rem]">
                    {t.setDefault}
                  </button>
                )}
                <button type="button" onClick={() => setToDelete(a)} className="label link-underline text-[0.6875rem] text-brand-mauve">
                  {sq.common.delete}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Drawer open={editing !== null} onClose={() => setEditing(null)} title={editing?.mode === "edit" ? t.edit : t.new} side="right">
        {editing && (
          <AddressForm
            key={editing.mode === "edit" ? editing.address.id : "new"}
            initial={
              editing.mode === "edit"
                ? toAddressInput(editing.address)
                : { isDefault: addresses.length === 0 }
            }
            hideDefault={addresses.length === 0 || (editing.mode === "edit" && editing.address.isDefault)}
            onCancel={() => setEditing(null)}
            onSubmit={async (data) => {
              if (editing.mode === "edit") await updateAddress(editing.address.id, data);
              else await addAddress(data);
              setEditing(null);
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={toDelete !== null}
        title={t.deleteTitle}
        body={toDelete ? t.deleteBody(toDelete.street) : ""}
        confirmLabel={t.deleteConfirm}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) void removeAddress(toDelete.id).catch(() => setFailed(true));
          setToDelete(null);
        }}
      />
    </AccountSection>
  );
}
