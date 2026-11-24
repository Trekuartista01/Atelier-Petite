"use client";

import { useState } from "react";
import { sq } from "@/content/sq";
import { useAdminStore } from "@/store/admin";
import { CheckboxField, FormNotice, TextField } from "@/components/ui/form";
import { AdminPageHeader, Panel, adminButton, centsToInput, parseEuros } from "../ui";

const t = sq.admin.settings;

/** /admin/cilesimet: shipping fee and the Apple Pay switch (Milestone 2: the `settings` table). */
export function SettingsPage() {
  const settings = useAdminStore((s) => s.settings);
  const saveSettings = useAdminStore((s) => s.saveSettings);
  const [fee, setFee] = useState(centsToInput(settings.shippingFee));
  const [applePay, setApplePay] = useState(settings.applePayEnabled);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-xl">
      <AdminPageHeader title={t.title} />
      <p className="mb-6 text-[0.8125rem] text-brand-mauve">{t.milestoneNote}</p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const cents = parseEuros(fee);
          if (!Number.isFinite(cents)) {
            setError(sq.admin.editor.errors.price);
            return;
          }
          setError(undefined);
          saveSettings({ ...settings, shippingFee: cents, applePayEnabled: applePay });
          setSaved(true);
        }}
      >
        <Panel>
          <div className="space-y-5">
            <TextField
              label={t.shippingFee}
              hint={t.shippingFeeHint}
              inputMode="decimal"
              value={fee}
              onChange={(e) => {
                setFee(e.target.value);
                setSaved(false);
              }}
              error={error}
            />
            <div>
              <CheckboxField
                label={t.applePay}
                checked={applePay}
                onChange={(e) => {
                  setApplePay(e.target.checked);
                  setSaved(false);
                }}
              />
              <p className="mt-1 pl-8 text-[0.75rem] text-brand-mauve">{t.applePayHint}</p>
            </div>
          </div>
        </Panel>
        <div className="mt-5 flex items-center gap-4">
          <button type="submit" className={adminButton.primary}>
            {sq.admin.common.save}
          </button>
          {saved && <FormNotice>{sq.admin.common.saved}</FormNotice>}
        </div>
      </form>
    </div>
  );
}
