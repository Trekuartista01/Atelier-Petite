"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { PiRulerLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { RollText } from "@/components/ui/RollText";
import { RevealText } from "@/components/ui/RevealText";
import { shopConfig } from "@/lib/config";
import { useShopSettings } from "@/components/providers/ShopSettings";
import { pixelPayload, trackPixel } from "@/lib/analytics/meta-pixel";
import { routes } from "@/lib/routes";
import { effectivePrice, formatPrice, formatPriceShort } from "@/lib/format";
import { sizeCm, sizesToShow, variantStockState, type StockState } from "@/lib/product";
import { selectLineQuantity, useCartStore } from "@/store/cart";
import { useHydrated } from "@/hooks/useHydrated";
import type { Product } from "@/types/shop";
import { Accordion } from "@/components/ui/Accordion";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Price } from "./Price";
import { WishlistButton } from "./WishlistButton";
import { SizeGuideDrawer } from "./SizeGuideDrawer";

const stockText = (state: StockState, stock: number) =>
  state === "out" ? sq.product.stock.out : state === "low" ? sq.product.stock.low(stock) : sq.product.stock.inStock;

/** Name, price, size/quantity, add to cart, wishlist, accordions. */
export function ProductPurchase({ product }: { product: Product }) {
  const shopSettings = useShopSettings();
  const [variantId, setVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const groupId = useId();
  const hydrated = useHydrated();
  const inCartRaw = useCartStore(selectLineQuantity(variantId));
  const inCart = hydrated ? inCartRaw : 0;

  // Meta Pixel: product view (no-op without marketing consent).
  useEffect(() => {
    trackPixel("ViewContent", pixelPayload([{ id: product.id, quantity: 1, unitPrice: effectivePrice(product) }], { content_name: product.name }));
  }, [product]);

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  // What can still be added for this size: stock (capped per line) minus what is already in the cart.
  const remaining = variant ? Math.max(0, Math.min(variant.stock, shopConfig.maxQuantityPerLine) - inCart) : 0;
  const allInCart = variant != null && variant.stock > 0 && remaining === 0;
  const maxQty = Math.max(1, remaining);

  const selectVariant = (id: string) => {
    setVariantId(id);
    setQuantity(1);
    setAdded(null);
  };

  const addToCart = () => {
    if (!variant || remaining <= 0) return;
    const addedQty = addItem(
      {
        productId: product.id,
        variantId: variant.id,
        slug: product.slug,
        name: product.name,
        sizeLabel: variant.sizeLabel,
        image: product.images[0],
        unitPrice: effectivePrice(product),
        maxQuantity: variant.stock,
      },
      Math.min(quantity, remaining),
    );
    if (addedQty > 0) {
      trackPixel("AddToCart", pixelPayload([{ id: product.id, quantity: addedQty, unitPrice: effectivePrice(product) }], { content_name: product.name }));
      setAdded(sq.product.addedTo(product.name, variant.sizeLabel));
      setQuantity(1);
      openCart();
    }
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <RevealText as="h1" text={product.name} className="text-[1.875rem] leading-[1.2] lg:text-[2.5rem]" />
        <WishlistButton productId={product.id} productName={product.name} className="mt-1 h-10 w-10 shrink-0 -mr-2" iconClassName="h-6 w-6" />
      </div>
      <Price price={product.price} salePrice={product.salePrice} className="mt-3 text-[1.25rem] lg:text-[1.375rem]" />

      {/* Size selector */}
      <fieldset className="mt-8 lg:mt-10" aria-describedby={`${groupId}-status`}>
        <div className="flex items-center justify-between gap-4">
          <legend className="label float-left text-[0.8125rem] font-semibold">
            {sq.product.size}
            {variant && (
              <span className="ml-2 font-normal tracking-normal normal-case">
                {[variant.sizeLabel, sizeCm(variant.sizeLabel) && `${sizeCm(variant.sizeLabel)} cm`].filter(Boolean).join(" · ")}
              </span>
            )}
          </legend>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            aria-haspopup="dialog"
            className="tap-target inline-flex items-center gap-2 text-[1.25rem] underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy"
          >
            <PiRulerLight className="h-4 w-4" aria-hidden />
            {sq.product.sizeGuide}
          </button>
        </div>
        <div className="clear-both mt-4 flex flex-wrap gap-2">
          {/* The whole size chart is listed (see sizesToShow); one the product doesn't have, or has none left of, is crossed out in red and can't be picked. */}
          {sizesToShow(product).map((size) => {
            const v = product.variants.find((x) => x.sizeLabel === size);
            const state: StockState = v ? variantStockState(v) : "out";
            const out = state === "out";
            const checked = v != null && v.id === variantId;
            return (
              <label
                key={size}
                className={`relative inline-flex min-h-11 min-w-[4.25rem] items-center justify-center overflow-hidden border px-3 text-[1rem] whitespace-nowrap transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-burgundy ${
                  out
                    ? "cursor-not-allowed border-brand-burgundy/15 text-brand-burgundy/35"
                    : checked
                      ? "cursor-pointer border-brand-burgundy bg-brand-burgundy text-brand-cream"
                      : "cursor-pointer border-brand-burgundy/25 hover:border-brand-burgundy"
                }`}
              >
                <input
                  type="radio"
                  name={`${groupId}-size`}
                  value={v?.id ?? size}
                  checked={checked}
                  disabled={out}
                  onChange={() => v && selectVariant(v.id)}
                  aria-label={sq.product.sizeOption(size, stockText(state, v?.stock ?? 0))}
                  className="sr-only"
                />
                <span aria-hidden>{size}</span>
                {out && <span aria-hidden className="size-slash pointer-events-none absolute inset-0" />}
              </label>
            );
          })}
        </div>
        <p id={`${groupId}-status`} className="mt-3 min-h-5 text-[1.25rem]" aria-live="polite">
          {variant ? (
            <span className={variantStockState(variant) === "low" ? "text-brand-mauve" : ""}>
              <span
                aria-hidden
                className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${
                  variantStockState(variant) === "low" ? "bg-brand-mauve" : "bg-brand-burgundy"
                }`}
              />
              {stockText(variantStockState(variant), variant.stock)}
            </span>
          ) : (
            <span className="text-brand-mauve">{sq.product.selectSizeHint}</span>
          )}
        </p>
      </fieldset>

      {/* Quantity + add to cart */}
      <div className="mt-6 flex gap-3">
        <QuantityStepper value={Math.min(quantity, maxQty)} max={maxQty} onChange={setQuantity} disabled={!variant || allInCart} />

        <button
          type="button"
          onClick={addToCart}
          disabled={!variant || allInCart}
          className="press group label h-12 min-w-0 flex-1 bg-brand-burgundy px-4 leading-tight font-semibold text-brand-cream min-[360px]:whitespace-nowrap transition-colors duration-500 hover:bg-brand-mauve disabled:cursor-not-allowed disabled:bg-brand-burgundy/40 disabled:hover:bg-brand-burgundy/40"
        >
          <RollText text={variant ? sq.product.addToCart : sq.product.selectSize} />
        </button>
      </div>

      {allInCart && <p className="mt-3 text-[1.25rem] text-brand-mauve">{sq.cart.allInCart}</p>}
      {/* The cart drawer opens visually; this announces the add for screen readers. */}
      <p role="status" className="sr-only">
        {added}
      </p>

      <ul className="mt-6 space-y-1.5 text-[1.25rem] text-brand-mauve">
        <li>{sq.product.shippingNote}</li>
        <li>{sq.product.exchangeNote}</li>
      </ul>

      <Accordion
        className="mt-10"
        headingLevel={2}
        defaultOpen={["description"]}
        items={[
          { id: "description", title: sq.product.accordions.description, content: <p>{product.description}</p> },
          ...(product.material ? [{ id: "material", title: sq.product.accordions.material, content: <p>{product.material}</p> }] : []),
          ...(product.care ? [{ id: "care", title: sq.product.accordions.care, content: <p>{product.care}</p> }] : []),
          {
            id: "delivery",
            title: sq.product.accordions.delivery,
            content: (
              <div className="space-y-3">
                <p>{sq.product.accordions.deliveryBody(
                    formatPrice(shopSettings.shippingFee),
                    shopSettings.freeShippingThreshold != null ? formatPriceShort(shopSettings.freeShippingThreshold) : null,
                  )}</p>
                <p>{sq.product.accordions.exchangeBody}</p>
                <Link href={routes.exchanges} className="label link-underline inline-block text-[0.8125rem]">
                  {sq.product.accordions.exchangeLink}
                </Link>
              </div>
            ),
          },
        ]}
      />

      <SizeGuideDrawer open={guideOpen} onClose={() => setGuideOpen(false)} highlight={variant?.sizeLabel} />
    </div>
  );
}
