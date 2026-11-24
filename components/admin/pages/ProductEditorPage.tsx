"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PiArrowLeftLight, PiTrashLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { ageGroupFor, slugify } from "@/lib/product";
import { useAdminStore } from "@/store/admin";
import { SIZE_LABELS, type Category, type Collection, type Product, type SizeLabel } from "@/types/shop";
import { ProductImage } from "@/components/product/ProductImage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CheckboxField, FormNotice, SelectField, TextField, TextareaField } from "@/components/ui/form";
import { AdminPageHeader, Panel, adminButton, centsToInput, parseEuros } from "../ui";

const t = sq.admin.editor;

interface EditorProps {
  categories: Pick<Category, "slug" | "name">[];
  collections: Pick<Collection, "slug" | "name" | "nameAccent">[];
}

type SizeState = Record<SizeLabel, { offered: boolean; stock: string }>;

const skuSize = (size: SizeLabel) => `${size.split(" ")[0].padStart(2, "0")}Y`;
/** "fustan-tweed-me-fjongo" → "FTMF" */
const codeFrom = (slug: string) =>
  slug
    .split("-")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 6) || "AP";

function initialSizes(product?: Product): SizeState {
  return Object.fromEntries(
    SIZE_LABELS.map((s) => {
      const v = product?.variants.find((x) => x.sizeLabel === s);
      return [s, { offered: Boolean(v), stock: String(v?.stock ?? 0) }];
    }),
  ) as SizeState;
}

/** /admin/produktet/i-ri and /admin/produktet/[id]: create or edit a product, its sizes, stock and photos. */
export function ProductEditorPage({ categories, collections }: EditorProps) {
  const params = useParams<{ id?: string }>();
  const router = useRouter();
  const products = useAdminStore((s) => s.products);
  const saveProduct = useAdminStore((s) => s.saveProduct);
  const deleteProduct = useAdminStore((s) => s.deleteProduct);
  const existing = params.id ? products.find((p) => p.id === params.id) : undefined;

  const [name, setName] = useState(existing?.name ?? "");
  const [slug, setSlug] = useState(existing?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(existing));
  const [description, setDescription] = useState(existing?.description ?? "");
  const [material, setMaterial] = useState(existing?.material ?? "");
  const [care, setCare] = useState(existing?.care ?? "");
  const [price, setPrice] = useState(centsToInput(existing?.price));
  const [salePrice, setSalePrice] = useState(centsToInput(existing?.salePrice));
  const [category, setCategory] = useState(existing?.category ?? categories[0]?.slug ?? "");
  const [cols, setCols] = useState<string[]>(existing?.collections ?? []);
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const [newImage, setNewImage] = useState("");
  const [sizes, setSizes] = useState<SizeState>(() => initialSizes(existing));
  const [published, setPublished] = useState(existing?.isPublished ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (params.id && !existing) {
    return (
      <div>
        <p className="text-brand-mauve">{sq.admin.common.notFound}</p>
        <Link href={routes.admin.products} className={`${adminButton.quiet} mt-4`}>
          {t.back}
        </Link>
      </div>
    );
  }

  const effectiveSlug = slugTouched ? slug : slugify(name);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const priceCents = parseEuros(price);
    const saleCents = salePrice.trim() ? parseEuros(salePrice) : undefined;
    if (name.trim().length < 2) errs.name = sq.validation.nameMin;
    if (!effectiveSlug) errs.slug = sq.validation.required;
    else if (products.some((p) => p.slug === effectiveSlug && p.id !== existing?.id)) errs.slug = t.errors.slugTaken;
    if (description.trim().length < 10) errs.description = sq.validation.messageMin;
    if (!Number.isFinite(priceCents) || priceCents <= 0) errs.price = t.errors.price;
    if (saleCents !== undefined && (!Number.isFinite(saleCents) || saleCents >= priceCents)) errs.salePrice = t.errors.salePrice;
    const offered = SIZE_LABELS.filter((s) => sizes[s].offered);
    if (offered.length === 0) errs.sizes = t.errors.sizes;
    if (images.length === 0) errs.images = t.errors.images;
    setErrors(errs);
    setSaved(false);
    if (Object.keys(errs).length) return;

    const id = existing?.id ?? `prod-${crypto.randomUUID()}`;
    const code = codeFrom(effectiveSlug);
    const product: Product = {
      id,
      slug: effectiveSlug,
      name: name.trim(),
      description: description.trim(),
      material: material.trim() || undefined,
      care: care.trim() || undefined,
      price: priceCents,
      salePrice: saleCents,
      category,
      collections: cols,
      images,
      variants: offered.map((s) => {
        const prev = existing?.variants.find((v) => v.sizeLabel === s);
        return {
          id: prev?.id ?? `${code}-${skuSize(s)}-${crypto.randomUUID().slice(0, 4)}`.toLowerCase(),
          sizeLabel: s,
          ageGroup: ageGroupFor(s),
          stock: Math.max(0, parseInt(sizes[s].stock, 10) || 0),
          sku: prev?.sku ?? `AP-${code}-${skuSize(s)}`,
        };
      }),
      isPublished: published,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    saveProduct(product);
    setSaved(true);
    if (!existing) router.replace(routes.admin.product(id));
  };

  const setSize = (s: SizeLabel, patch: Partial<SizeState[SizeLabel]>) => setSizes((prev) => ({ ...prev, [s]: { ...prev[s], ...patch } }));

  return (
    <form onSubmit={save} noValidate>
      <Link href={routes.admin.products} className={`${adminButton.quiet} -ml-2 mb-2`}>
        <PiArrowLeftLight className="h-4 w-4" aria-hidden />
        {t.back}
      </Link>
      <AdminPageHeader
        title={existing ? t.editTitle : t.newTitle}
        intro={existing?.name}
        actions={
          <>
            {existing && (
              <Link href={routes.product(existing.slug)} target="_blank" className={adminButton.quiet}>
                {sq.admin.nav.viewShop}
              </Link>
            )}
            <button type="submit" className={adminButton.primary}>
              {t.save}
            </button>
          </>
        }
      />
      {saved && (
        <div className="mb-6">
          <FormNotice>{t.saved}</FormNotice>
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Panel title={t.sections.basics}>
            <div className="space-y-5">
              <TextField label={t.fields.name} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
              <TextField
                label={t.fields.slug}
                hint={t.fields.slugHint}
                value={effectiveSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                error={errors.slug}
              />
              <TextareaField label={t.fields.description} value={description} onChange={(e) => setDescription(e.target.value)} error={errors.description} />
              <div className="grid gap-5 md:grid-cols-2">
                <TextareaField label={t.fields.material} optional value={material} onChange={(e) => setMaterial(e.target.value)} className="min-h-20" />
                <TextareaField label={t.fields.care} optional value={care} onChange={(e) => setCare(e.target.value)} className="min-h-20" />
              </div>
            </div>
          </Panel>

          <Panel title={t.sections.sizes}>
            {errors.sizes && (
              <p role="alert" className="mb-3 text-[0.8125rem] text-brand-mauve">
                {errors.sizes}
              </p>
            )}
            <div className="-mx-5 overflow-x-auto sm:mx-0">
              <table className="w-full min-w-[26rem] border-collapse text-left text-[0.875rem]">
                <thead>
                  <tr className="border-b border-brand-burgundy/25 text-[0.625rem] tracking-[0.12em] uppercase">
                    <th scope="col" className="px-3 py-2 pl-5 font-semibold sm:pl-0">
                      {sq.product.size}
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      {t.fields.offered}
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      {t.fields.stock}
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      {t.fields.sku}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_LABELS.map((s) => {
                    const row = sizes[s];
                    return (
                      <tr key={s} className={`border-b border-brand-burgundy/10 ${row.offered ? "" : "text-brand-burgundy/45"}`}>
                        <th scope="row" className="px-3 py-1.5 pl-5 font-normal sm:pl-0">
                          {s}
                        </th>
                        <td className="px-3 py-1.5">
                          <input
                            type="checkbox"
                            checked={row.offered}
                            onChange={(e) => setSize(s, { offered: e.target.checked })}
                            aria-label={`${t.fields.offered}: ${s}`}
                            className="h-4 w-4 accent-brand-burgundy"
                          />
                        </td>
                        <td className="px-3 py-1.5">
                          <input
                            type="number"
                            min={0}
                            inputMode="numeric"
                            disabled={!row.offered}
                            value={row.stock}
                            onChange={(e) => setSize(s, { stock: e.target.value })}
                            aria-label={`${t.fields.stock}: ${s}`}
                            className="h-9 w-20 border border-brand-burgundy/30 bg-brand-cream px-2 focus:border-brand-burgundy focus:outline-none disabled:opacity-40"
                          />
                        </td>
                        <td className="px-3 py-1.5 text-[0.75rem] text-brand-mauve">
                          {existing?.variants.find((v) => v.sizeLabel === s)?.sku ?? (row.offered ? `AP-${codeFrom(effectiveSlug)}-${skuSize(s)}` : "")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title={t.sections.images}>
            <p className="mb-4 text-[0.8125rem] text-brand-mauve">{t.fields.imagesHint}</p>
            {errors.images && (
              <p role="alert" className="mb-3 text-[0.8125rem] text-brand-mauve">
                {errors.images}
              </p>
            )}
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((src, i) => (
                <li key={`${src}-${i}`} className="relative">
                  <div className="relative aspect-[3/4] overflow-hidden bg-brand-blush/40">
                    <ProductImage src={src} alt="" sizes="120px" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setImages((list) => list.filter((_, j) => j !== i))}
                    aria-label={`${t.fields.removeImage} ${i + 1}`}
                    className="absolute top-1 right-1 flex h-8 w-8 items-center justify-center bg-brand-cream/90 hover:bg-brand-cream"
                  >
                    <PiTrashLight className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <TextField
                label={t.fields.imageUrl}
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="/images/…"
                wrapperClassName="min-w-0 flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  const src = newImage.trim();
                  // Milestone 1: site paths only (next/image rejects unconfigured hosts). Milestone 2: Supabase Storage upload.
                  if (src.startsWith("/") && !src.startsWith("//")) {
                    setImages((list) => [...list, src]);
                    setNewImage("");
                  }
                }}
                className={`${adminButton.outline} self-end`}
              >
                {t.fields.addImage}
              </button>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title={t.sections.pricing}>
            <div className="space-y-5">
              <TextField label={t.fields.price} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} error={errors.price} placeholder="0,00" />
              <TextField
                label={t.fields.salePrice}
                inputMode="decimal"
                optional
                hint={t.fields.salePriceHint}
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                error={errors.salePrice}
              />
            </div>
          </Panel>
          <Panel title={t.fields.category}>
            <div className="space-y-5">
              <SelectField label={t.fields.category} options={categories.map((c) => ({ value: c.slug, label: c.name }))} value={category} onChange={(e) => setCategory(e.target.value)} />
              <fieldset>
                <legend className="mb-2 text-[0.8125rem]">{t.fields.collections}</legend>
                <div className="space-y-2">
                  {collections.map((c) => (
                    <CheckboxField
                      key={c.slug}
                      label={[c.name, c.nameAccent].filter(Boolean).join(" ")}
                      checked={cols.includes(c.slug)}
                      onChange={(e) => setCols((list) => (e.target.checked ? [...list, c.slug] : list.filter((x) => x !== c.slug)))}
                    />
                  ))}
                </div>
              </fieldset>
            </div>
          </Panel>
          <Panel title={t.sections.visibility}>
            <CheckboxField label={t.fields.published} checked={published} onChange={(e) => setPublished(e.target.checked)} />
          </Panel>
          <button type="submit" className={`${adminButton.primary} w-full`}>
            {t.save}
          </button>
          {existing && (
            <button type="button" onClick={() => setConfirmDelete(true)} className={`${adminButton.quiet} w-full justify-center`}>
              <PiTrashLight className="h-4 w-4" aria-hidden />
              {t.delete}
            </button>
          )}
        </div>
      </div>

      {existing && (
        <ConfirmDialog
          open={confirmDelete}
          title={t.deleteConfirm.title}
          body={t.deleteConfirm.body(existing.name)}
          confirmLabel={t.deleteConfirm.confirm}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteProduct(existing.id);
            router.replace(routes.admin.products);
          }}
        />
      )}
    </form>
  );
}
