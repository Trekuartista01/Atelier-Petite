"use client";

import Link from "next/link";
import { useEffect } from "react";
import { PiWarningCircleLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { RevealText } from "@/components/ui/RevealText";
import { routes } from "@/lib/routes";
import { formatDate, formatPrice } from "@/lib/format";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { pixelPayload, trackPixel } from "@/lib/analytics/meta-pixel";
import { Bow } from "@/components/brand/Logo";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/ui/Reveal";

const t = sq.checkout;

/** /pagesa/sukses: thank-you + the order just placed (kept in sessionStorage by the checkout). */
export function CheckoutSuccessPage() {
  const hydrated = useHydrated();
  const order = useCheckoutStore((s) => s.lastOrder);
  const finalize = useCheckoutStore((s) => s.finalize);
  const clearCart = useCartStore((s) => s.clear);

  // Empty the cart once per placed order (not on every visit to this page).
  useEffect(() => {
    if (!hydrated || !finalize()) return;
    clearCart();
    // Meta Pixel: Purchase, once per order. eventID = order number, for Conversions API de-duplication later.
    const placed = useCheckoutStore.getState().lastOrder;
    if (placed) {
      trackPixel(
        "Purchase",
        pixelPayload(
          placed.items.map((i) => ({ id: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })),
          { value: placed.total / 100, payment_type: placed.paymentMethod },
        ),
        placed.orderNumber,
      );
    }
  }, [hydrated, finalize, clearCart]);

  const shown = hydrated ? order : null;
  const cod = shown?.paymentMethod === "para_ne_dore";
  // A guest order has no user, so there is no order page to link to.
  const guest = shown !== null && !shown.userId;

  return (
    <div className="container-site pt-14 pb-20 lg:pt-20 lg:pb-28">
      <Reveal immediate className="text-center">
        <Bow className="mx-auto h-8 w-auto fill-brand-rose" />
        <p className="eyebrow mt-6 text-brand-mauve">{t.success.eyebrow}</p>
        <RevealText as="h1" text={t.success.title} className="mt-3 text-[2.75rem] leading-[1.1] lg:text-[3.75rem]" />
        <p className="mx-auto mt-5 max-w-[36rem] text-[1.25rem] leading-relaxed text-brand-burgundy/80" role="status">
          {shown ? t.success.bodyWithEmail(shown.contactEmail) : t.success.body}
        </p>
        {/* Cash-on-delivery variant: nothing has been charged yet. */}
        {cod && (
          <div className="mx-auto mt-6 max-w-[36rem] border-y border-brand-burgundy/15 py-4">
            <p className="text-[1.25rem]">{t.success.cod}</p>
            <p className="mt-1 text-[1.25rem] text-brand-mauve">{t.success.codAmount(formatPrice(shown.total))}</p>
          </div>
        )}
        {shown && (
          <p className="mt-8 inline-flex flex-col items-center gap-1 border border-brand-burgundy/20 px-8 py-4">
            <span className="eyebrow text-[1rem] text-brand-mauve">{t.success.orderNumber}</span>
            <span className="text-[1.5rem] tracking-[0.06em]">{shown.orderNumber}</span>
            <span className="text-[1rem] text-brand-mauve">{formatDate(shown.createdAt)}</span>
          </p>
        )}
        {guest && <p className="mx-auto mt-5 max-w-[30rem] text-[1.25rem] text-brand-mauve">{t.success.guestNote}</p>}
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          {!guest && <ButtonLink href={routes.orders}>{t.success.viewOrders}</ButtonLink>}
          <ButtonLink href={routes.shop} variant={guest ? "primary" : "outline"}>
            {t.success.continueShopping}
          </ButtonLink>
        </div>
      </Reveal>

      {shown && (
        <section aria-labelledby="success-details" className="mt-16 grid gap-10 border-t border-brand-burgundy/15 pt-12 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-14 lg:gap-24">
          <div className="min-w-0">
            <h2 id="success-details" className="eyebrow mb-6 text-[1rem]">
              {t.success.details}
            </h2>
            <OrderSummary
              lines={shown.items.map((i) => ({
                key: i.id,
                name: i.productName,
                sizeLabel: i.sizeLabel,
                image: i.image,
                unitPrice: i.unitPrice,
                quantity: i.quantity,
              }))}
              subtotal={shown.subtotal}
              shipping={shown.shippingFee}
              total={shown.total}
            />
          </div>
          <dl className="space-y-6 text-[1.25rem] leading-relaxed">
            <div>
              <dt className="eyebrow mb-2 text-[1rem] text-brand-mauve">{t.review.shipTo}</dt>
              <dd>
                <address className="not-italic">
                  {shown.shippingAddress.fullName}
                  <br />
                  {shown.shippingAddress.street}
                  <br />
                  {shown.shippingAddress.postalCode ? `${shown.shippingAddress.postalCode} ` : ""}
                  {shown.shippingAddress.city}
                  <br />
                  {shown.shippingAddress.phone}
                </address>
              </dd>
            </div>
            <div>
              <dt className="eyebrow mb-2 text-[1rem] text-brand-mauve">{t.review.method}</dt>
              <dd>
                {t.delivery.courier}
                <br />
                <span className="text-brand-mauve">{t.delivery.time}</span>
              </dd>
            </div>
            <div>
              <dt className="eyebrow mb-2 text-[1rem] text-brand-mauve">{t.success.paymentMethod}</dt>
              <dd>
                {sq.payment.methods[shown.paymentMethod]}
                <br />
                <span className="text-brand-mauve">{sq.payment.status[shown.paymentStatus]}</span>
              </dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}

/**
 * /pagesa/deshtoi: payment failed. The cart is untouched, so "Provo përsëri" goes straight back to checkout;
 * "Paguaj me para në dorë" goes back with cash on delivery preselected.
 */
export function CheckoutFailedPage() {
  return (
    <div className="container-site pt-14 pb-20 lg:pt-20 lg:pb-28">
      <Reveal immediate className="text-center">
        <PiWarningCircleLight className="mx-auto h-10 w-10 text-brand-mauve" aria-hidden />
        <p className="eyebrow mt-6 text-brand-mauve">{t.failed.eyebrow}</p>
        <RevealText as="h1" text={t.failed.title} className="mt-3 text-[2.5rem] leading-[1.1] lg:text-[3.25rem]" />
        <p className="mx-auto mt-5 max-w-[36rem] text-[1.25rem] leading-relaxed text-brand-burgundy/80" role="alert">
          {t.failed.body}
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={routes.checkout}>{t.failed.retry}</ButtonLink>
          <ButtonLink href={routes.checkoutCashOnDelivery} variant="outline">
            {t.failed.switchToCod}
          </ButtonLink>
        </div>
        <p className="mx-auto mt-4 max-w-[30rem] text-[1.25rem] text-brand-mauve">{t.failed.switchToCodNote}</p>
        <Link href={routes.cart} className="label link-underline mt-8 inline-block text-[0.8125rem]">
          {t.failed.backToCart}
        </Link>
        <p className="mt-10 text-[1.25rem] text-brand-mauve">
          {t.failed.help}{" "}
          <Link href={routes.contact} className="underline decoration-brand-burgundy/40 underline-offset-4 hover:decoration-brand-burgundy">
            {t.failed.contact}
          </Link>
        </p>
      </Reveal>
    </div>
  );
}
