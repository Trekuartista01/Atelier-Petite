"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { shopConfig } from "@/lib/config";
import { hasLowStock, useAdminStore } from "@/store/admin";
import { SIZE_LABELS } from "@/types/shop";
import { CheckboxField } from "@/components/ui/form";
import { AdminPageHeader } from "../ui";

const t = sq.admin.stock;

/** /admin/stoku: every product × size in one grid; stock saves when a field loses focus. */
export function StockPage() {
  const router = useRouter();
  const params = useSearchParams();
  const lowOnly = params.get("ulet") === "1";
  const products = useAdminStore((s) => s.products);
  const setStock = useAdminStore((s) => s.setStock);
  const shown = lowOnly ? products.filter(hasLowStock) : products;

  return (
    <div>
      <AdminPageHeader title={t.title} intro={t.intro} />
      <div className="mb-4">
        <CheckboxField label={t.lowOnly} checked={lowOnly} onChange={(e) => router.replace(e.target.checked ? `${routes.admin.stock}?ulet=1` : routes.admin.stock)} />
      </div>
      <div className="-mx-4 overflow-x-auto sm:mx-0">
        <table className="w-full min-w-[52rem] border-collapse text-left text-[0.8125rem]">
          <thead>
            <tr className="border-b border-brand-burgundy/25 text-[0.625rem] tracking-[0.1em] uppercase">
              <th scope="col" className="sticky left-0 bg-brand-cream px-3 py-2 pl-4 font-semibold sm:pl-0">
                {sq.admin.products.columns.product}
              </th>
              {SIZE_LABELS.map((s) => (
                <th key={s} scope="col" className="px-1 py-2 text-center font-semibold whitespace-nowrap">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className="border-b border-brand-burgundy/10">
                <th scope="row" className="sticky left-0 bg-brand-cream px-3 py-1.5 pl-4 font-normal sm:pl-0">
                  <Link href={routes.admin.product(p.id)} className="underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                </th>
                {SIZE_LABELS.map((s) => {
                  const v = p.variants.find((x) => x.sizeLabel === s);
                  if (!v) {
                    return (
                      <td key={s} className="px-1 py-1.5 text-center text-brand-burgundy/30">
                        {t.notOffered}
                      </td>
                    );
                  }
                  const low = v.stock <= shopConfig.lowStockThreshold;
                  return (
                    <td key={s} className="px-1 py-1.5 text-center">
                      <input
                        // Keyed by stock so an outside change (another tab, an order) refreshes the field.
                        key={`${v.id}-${v.stock}`}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        defaultValue={v.stock}
                        aria-label={t.stockFor(p.name, s)}
                        onBlur={(e) => {
                          const n = parseInt(e.target.value, 10);
                          if (Number.isFinite(n) && n !== v.stock) setStock(p.id, v.id, n);
                        }}
                        className={`h-9 w-14 border text-center focus:border-brand-burgundy focus:outline-none ${
                          v.stock === 0 ? "border-brand-mauve bg-brand-pink/50" : low ? "border-brand-burgundy/30 bg-brand-pink/25" : "border-brand-burgundy/20 bg-brand-cream"
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
