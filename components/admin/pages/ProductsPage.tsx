"use client";

import Link from "next/link";
import { useState } from "react";
import { PiMagnifyingGlassLight, PiPlusLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { formatPrice } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";
import { hasLowStock, totalStock, useAdminStore } from "@/store/admin";
import type { Category } from "@/types/shop";
import { ProductImage } from "@/components/product/ProductImage";
import { AdminPageHeader, adminButton } from "../ui";

const t = sq.admin.products;

/** /admin/produktet: catalogue with stock status; search and category filter. */
export function ProductsPage({ categories }: { categories: Pick<Category, "slug" | "name">[] }) {
  const products = useAdminStore((s) => s.products);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const catName = new Map(categories.map((c) => [c.slug, c.name]));

  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const shown = products
    .filter((p) => !category || p.category === category)
    .filter((p) => terms.every((term) => normalizeSearch(`${p.name} ${p.slug} ${p.variants.map((v) => v.sku).join(" ")}`).includes(term)));

  return (
    <div>
      <AdminPageHeader
        title={t.title}
        intro={t.count(shown.length)}
        actions={
          <Link href={routes.admin.newProduct} className={adminButton.primary}>
            <PiPlusLight className="h-4 w-4" aria-hidden />
            {t.add}
          </Link>
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative block sm:w-72">
          <span className="sr-only">{t.searchPlaceholder}</span>
          <PiMagnifyingGlassLight className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-10 w-full border border-brand-burgundy/30 bg-brand-cream pr-3 pl-9 text-[0.875rem] focus:border-brand-burgundy focus:outline-none"
          />
        </label>
        <label className="block sm:w-56">
          <span className="sr-only">{t.category}</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 w-full border border-brand-burgundy/30 bg-brand-cream px-3 text-[0.875rem] focus:border-brand-burgundy focus:outline-none"
          >
            <option value="">{`${t.category}: ${sq.admin.common.all}`}</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="-mx-4 overflow-x-auto sm:mx-0">
        <table className="w-full min-w-[42rem] border-collapse text-left text-[0.875rem]">
          <thead>
            <tr className="border-b border-brand-burgundy/25 text-[0.625rem] tracking-[0.12em] uppercase">
              {[t.columns.product, t.columns.category, t.columns.price, t.columns.stock, t.columns.status].map((c) => (
                <th key={c} scope="col" className="px-3 py-2 font-semibold first:pl-4 sm:first:pl-0">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => {
              const stock = totalStock(p);
              return (
                <tr key={p.id} className="border-b border-brand-burgundy/10 align-middle hover:bg-brand-blush/30">
                  <th scope="row" className="px-3 py-2 font-normal first:pl-4 sm:first:pl-0">
                    <Link href={routes.admin.product(p.id)} className="flex items-center gap-3">
                      <span className="relative aspect-[3/4] w-10 shrink-0 overflow-hidden bg-brand-blush/40">
                        <ProductImage src={p.images[0]} alt="" sizes="40px" />
                      </span>
                      <span className="underline-offset-4 hover:underline">{p.name}</span>
                    </Link>
                  </th>
                  <td className="px-3 py-2 text-brand-mauve">{catName.get(p.category) ?? p.category}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {p.salePrice != null ? (
                      <>
                        {formatPrice(p.salePrice)} <s className="text-brand-mauve">{formatPrice(p.price)}</s>
                      </>
                    ) : (
                      formatPrice(p.price)
                    )}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {t.pieces(stock)}
                    {stock === 0 ? (
                      <span className="ml-2 text-[0.75rem] text-brand-mauve">{t.soldOut}</span>
                    ) : hasLowStock(p) ? (
                      <span className="ml-2 bg-brand-pink/50 px-1.5 text-[0.75rem]">{t.lowStock}</span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`text-[0.75rem] ${p.isPublished ? "" : "text-brand-mauve"}`}>{p.isPublished ? t.published : t.draft}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
