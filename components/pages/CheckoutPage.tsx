"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PiCaretDownLight, PiCheckLight, PiLockSimpleLight, PiPlusLight, PiTruckLight } from "react-icons/pi";
import { SiApplepay } from "react-icons/si";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { shopSettings } from "@/lib/data/settings";
import { showDevTools } from "@/lib/dev";
import { formatPrice } from "@/lib/format";
import { shippingFee } from "@/lib/cart";
import { pixelPayload, trackPixel, type PixelItem } from "@/lib/analytics/meta-pixel";
import { checkoutContactSchema, type CheckoutContactInput } from "@/lib/validation/checkout";
import { useAuth } from "@/hooks/useAuth";
import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore, type DemoAccount } from "@/store/auth";
import { selectCartSubtotal, useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { useAdminStore } from "@/store/admin";
import type { Address, CartItem, Order, PaymentMethod, UserProfile } from "@/types/shop";
import { AddressForm } from "@/components/account/AddressForm";
import { CheckoutAuthGate } from "@/components/checkout/CheckoutAuthGate";
import { CardMarks } from "@/components/checkout/PaymentMarks";
import { OrderSummary, type SummaryLine } from "@/components/checkout/OrderSummary";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CheckboxField, SubmitButton, TextField, fakeLatency } from "@/components/ui/form";

const t = sq.checkout;

const STEPS = ["contact", "address", "delivery", "payment", "review"] as const;
type Step = (typeof STEPS)[number];

/** Payment options in display order. Apple Pay only when enabled in settings. No installments. */
const PAYMENT_METHODS: PaymentMethod[] = shopSettings.applePayEnabled ? ["kartele", "apple_pay", "para_ne_dore"] : ["kartele", "para_ne_dore"];

/** ?menyra=para-ne-dore (from the failed-payment page) preselects cash on delivery. */
function initialPaymentMethod(): PaymentMethod {
  if (typeof window === "undefined") return "kartele";
  return new URLSearchParams(window.location.search).get("menyra") === "para-ne-dore" ? "para_ne_dore" : "kartele";
}

const paysOnline = (m: PaymentMethod) => m !== "para_ne_dore";

const toPixelItems = (items: CartItem[]): PixelItem[] => items.map((i) => ({ id: i.productId, quantity: i.quantity, unitPrice: i.unitPrice }));

const toLines = (items: CartItem[]): SummaryLine[] =>
  items.map((i) => ({ key: i.variantId, name: i.name, sizeLabel: i.sizeLabel, image: i.image, unitPrice: i.unitPrice, quantity: i.quantity }));

/* -------------------------------------------------------------------------- */
/* Shared bits                                                                */
/* -------------------------------------------------------------------------- */

function StepSection({
  step,
  current,
  title,
  summary,
  onEdit,
  children,
}: {
  step: Step;
  current: Step;
  title: string;
  summary?: React.ReactNode;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  const index = STEPS.indexOf(step);
  const currentIndex = STEPS.indexOf(current);
  const state = index === currentIndex ? "active" : index < currentIndex ? "done" : "upcoming";
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-b border-brand-burgundy/15 py-7 first:pt-0 lg:py-9">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.8125rem] ${
            state === "upcoming" ? "border border-brand-burgundy/25 text-brand-burgundy/50" : "bg-brand-burgundy text-brand-cream"
          }`}
        >
          {state === "done" ? <PiCheckLight className="h-4 w-4" /> : index + 1}
        </span>
        <h2
          id={headingId}
          tabIndex={-1}
          data-step-heading={step}
          className={`flex-1 text-[1.25rem] leading-tight focus:outline-none lg:text-[1.5rem] ${state === "upcoming" ? "text-brand-burgundy/45" : ""}`}
        >
          <span className="sr-only">{t.stepLabel(index + 1, STEPS.length)}: </span>
          {title}
        </h2>
        {state === "done" && onEdit && (
          <button type="button" onClick={onEdit} className="label link-underline shrink-0 text-[0.6875rem]">
            {t.edit}
            <span className="sr-only">: {title}</span>
          </button>
        )}
      </div>
      {state === "done" && summary && <div className="mt-4 pl-12 text-[0.875rem] leading-relaxed text-brand-burgundy/80">{summary}</div>}
      {state === "active" && <div className="mt-6 sm:pl-12">{children}</div>}
    </section>
  );
}

function AddressLines({ address }: { address: Pick<Address, "fullName" | "street" | "postalCode" | "city" | "phone" | "notes"> }) {
  return (
    <address className="not-italic">
      {address.fullName}
      <br />
      {address.street}, {address.postalCode ? `${address.postalCode} ` : ""}
      {address.city}
      <br />
      {address.phone}
    </address>
  );
}

function ContinueButton({ disabled, onClick }: { disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="label mt-7 h-12 bg-brand-burgundy px-8 font-semibold text-brand-cream transition-colors duration-500 hover:bg-brand-mauve disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-full"
    >
      {t.continue}
    </button>
  );
}

/** A radio rendered as a bordered card. */
function RadioCard({
  name,
  checked,
  disabled,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex gap-4 border p-5 transition-colors ${
        disabled
          ? "cursor-not-allowed border-brand-burgundy/15 opacity-55"
          : checked
            ? "cursor-pointer border-brand-burgundy bg-brand-blush/30"
            : "cursor-pointer border-brand-burgundy/25 hover:border-brand-burgundy/60"
      }`}
    >
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onChange} className="mt-1 h-4 w-4 shrink-0 accent-brand-burgundy" />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/* Steps                                                                      */
/* -------------------------------------------------------------------------- */

function ContactStep({ initial, onDone }: { initial: CheckoutContactInput; onDone: (data: CheckoutContactInput) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutContactInput>({ resolver: zodResolver(checkoutContactSchema), defaultValues: initial });

  return (
    <form noValidate onSubmit={handleSubmit(onDone)}>
      <p className="mb-6 text-[0.9375rem] text-brand-mauve">{t.contact.intro}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label={t.contact.email} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <TextField
          label={t.contact.phone}
          type="tel"
          autoComplete="tel"
          placeholder="+383 44 123 456"
          hint={t.contact.phoneHint}
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>
      <SubmitButton className="mt-7 max-sm:w-full">{t.continue}</SubmitButton>
    </form>
  );
}

function AddressStep({
  addresses,
  selectedId,
  onSelect,
  onDone,
  defaults,
}: {
  addresses: Address[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDone: () => void;
  defaults: { fullName: string; phone: string };
}) {
  const addAddress = useAuthStore((s) => s.addAddress);
  const [adding, setAdding] = useState(addresses.length === 0);
  const sorted = [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  if (adding) {
    return (
      <div>
        <p className="mb-6 text-[0.9375rem] text-brand-mauve">{addresses.length === 0 ? t.address.none : t.address.savedNote}</p>
        <AddressForm
          initial={{ ...defaults, isDefault: addresses.length === 0 }}
          hideDefault={addresses.length === 0}
          submitLabel={t.address.saveAndUse}
          onCancel={addresses.length > 0 ? () => setAdding(false) : undefined}
          onSubmit={(data) => {
            const saved = addAddress({ ...data, postalCode: data.postalCode || undefined, notes: data.notes || undefined });
            onSelect(saved.id);
            setAdding(false);
            onDone();
          }}
        />
      </div>
    );
  }

  return (
    <fieldset>
      <legend className="mb-5 text-[0.9375rem] text-brand-mauve">{t.address.choose}</legend>
      <div className="grid gap-3 md:grid-cols-2">
        {sorted.map((a) => (
          <RadioCard key={a.id} name="checkout-address" checked={selectedId === a.id} onChange={() => onSelect(a.id)}>
            <span className="flex items-start justify-between gap-3 text-[0.9375rem]">
              {a.fullName}
              {a.isDefault && (
                <span className="shrink-0 bg-brand-blush px-2 py-0.5 text-[0.625rem] tracking-[0.14em] uppercase">{sq.account.addresses.default}</span>
              )}
            </span>
            <span className="mt-2 block text-[0.8125rem] leading-relaxed text-brand-burgundy/75">
              {a.street}
              <br />
              {a.postalCode ? `${a.postalCode} ` : ""}
              {a.city} · {a.phone}
            </span>
          </RadioCard>
        ))}
      </div>
      <button type="button" onClick={() => setAdding(true)} className="label mt-5 inline-flex items-center gap-2 text-[0.6875rem] font-semibold">
        <PiPlusLight className="h-4 w-4" aria-hidden />
        {t.address.addNew}
      </button>
      <div>
        <ContinueButton disabled={!selectedId} onClick={onDone} />
      </div>
    </fieldset>
  );
}

/** One courier (Express), one flat fee: nothing to choose, just confirm. */
function DeliveryStep({ fee, onDone }: { fee: number; onDone: () => void }) {
  return (
    <div>
      <p className="mb-5 text-[0.9375rem] text-brand-mauve">{t.delivery.intro}</p>
      <div className="flex gap-4 border border-brand-burgundy bg-brand-blush/30 p-5">
        <PiTruckLight className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline justify-between gap-4 text-[0.9375rem]">
            <span>{t.delivery.courier}</span>
            <span>{formatPrice(fee)}</span>
          </p>
          <p className="mt-1 text-[0.8125rem] text-brand-mauve">{t.delivery.time}</p>
          <p className="mt-1 text-[0.8125rem] text-brand-mauve">{t.delivery.kosovoOnly}</p>
        </div>
      </div>
      <ContinueButton onClick={onDone} />
    </div>
  );
}

function PaymentStep({ method, onChange, onDone }: { method: PaymentMethod; onChange: (m: PaymentMethod) => void; onDone: () => void }) {
  const copy: Record<PaymentMethod, { label: string; note: string; extra?: React.ReactNode }> = {
    kartele: {
      label: t.payment.card,
      note: t.payment.cardNote,
      extra: (
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-brand-burgundy/80">
          <CardMarks className="h-4 w-auto" />
          {t.payment.cardBrands}
        </span>
      ),
    },
    apple_pay: { label: t.payment.applePay, note: t.payment.applePayNote, extra: <SiApplepay className="mt-1 h-6 w-auto" aria-hidden /> },
    para_ne_dore: { label: t.payment.cod, note: t.payment.codNote },
  };

  return (
    <fieldset>
      <legend className="mb-5 text-[0.9375rem] text-brand-mauve">{t.payment.choose}</legend>
      <div className="grid gap-3">
        {PAYMENT_METHODS.map((m) => (
          <RadioCard key={m} name="checkout-payment" checked={method === m} onChange={() => onChange(m)}>
            <span className="block text-[0.9375rem]">{copy[m].label}</span>
            {copy[m].extra}
            <span className="mt-2 block text-[0.8125rem] leading-relaxed text-brand-mauve">{copy[m].note}</span>
          </RadioCard>
        ))}
      </div>
      <ContinueButton onClick={onDone} />
    </fieldset>
  );
}

/* -------------------------------------------------------------------------- */
/* Flow                                                                       */
/* -------------------------------------------------------------------------- */

const newOrderNumber = () => `AP-${Math.floor(10000 + Math.random() * 90000)}`;
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`);

function buildOrder(
  user: UserProfile,
  items: CartItem[],
  contact: CheckoutContactInput,
  address: Address,
  paymentMethod: PaymentMethod,
  subtotal: number,
  fee: number,
): Order {
  const id = `ord-${newId()}`;
  const now = new Date().toISOString();
  return {
    id,
    orderNumber: newOrderNumber(),
    userId: user.id,
    // Fulfilment starts at "e_re" for every order; payment is tracked on its own.
    status: "e_re",
    statusHistory: [{ status: "e_re", at: now }],
    paymentMethod,
    // Mock: online payments succeed here (failures go to /pagesa/deshtoi). Cash is collected on delivery.
    paymentStatus: paysOnline(paymentMethod) ? "e_paguar" : "ne_pritje",
    paidAt: paysOnline(paymentMethod) ? now : undefined,
    items: items.map((i) => ({
      id: `${id}-${i.variantId}`,
      orderId: id,
      productId: i.productId,
      variantId: i.variantId,
      productName: i.name,
      productSlug: i.slug,
      sizeLabel: i.sizeLabel,
      image: i.image,
      unitPrice: i.unitPrice,
      quantity: i.quantity,
    })),
    subtotal,
    shippingFee: fee,
    total: subtotal + fee,
    country: "XK",
    shippingAddress: {
      fullName: address.fullName,
      phone: address.phone,
      city: address.city,
      street: address.street,
      postalCode: address.postalCode,
      notes: address.notes,
    },
    contactEmail: contact.email,
    contactPhone: contact.phone,
    createdAt: now,
  };
}

function CheckoutSteps({ user, items, subtotal }: { user: UserProfile; items: CartItem[]; subtotal: number }) {
  const router = useRouter();
  const addresses = useAuthStore((s) => s.addresses);
  const placeOrder = useCheckoutStore((s) => s.placeOrder);
  const rootRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<Step>("contact");
  const [contact, setContact] = useState<CheckoutContactInput>({ email: user.email, phone: user.phone ?? "" });
  const [addressId, setAddressId] = useState<string | null>(() => (addresses.find((a) => a.isDefault) ?? addresses[0])?.id ?? null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(initialPaymentMethod);
  const [terms, setTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [simulateFail, setSimulateFail] = useState(false);
  const [paying, setPaying] = useState(false);

  // A removed address can't stay selected.
  const address = addresses.find((a) => a.id === addressId) ?? null;
  const fee = shippingFee(subtotal);
  const online = paysOnline(paymentMethod);

  // Meta Pixel: checkout started (once per checkout run; no-op without marketing consent).
  const initialItems = useRef(items);
  useEffect(() => {
    trackPixel("InitiateCheckout", pixelPayload(toPixelItems(initialItems.current)));
  }, []);

  const goTo = (next: Step) => {
    setStep(next);
    // Move focus to the new step's heading so keyboard and screen-reader users follow along.
    requestAnimationFrame(() => {
      const heading = rootRef.current?.querySelector<HTMLElement>(`[data-step-heading="${next}"]`);
      heading?.focus({ preventScroll: true });
      heading?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  // An address that disappeared (deleted in another tab) sends the user back to that step.
  const currentStep: Step = !address && (step === "delivery" || step === "payment" || step === "review") ? "address" : step;

  const pay = async () => {
    if (!terms) {
      setTermsError(true);
      return;
    }
    if (!address) return;
    setPaying(true);
    // Milestone 2: create the order server-side; for card / Apple Pay, then redirect to the bank's payment page.
    await fakeLatency(1200);
    if (online && simulateFail) {
      router.push(routes.checkoutFailed);
      setPaying(false);
      return;
    }
    const order = buildOrder(user, items, contact, address, paymentMethod, subtotal, fee);
    placeOrder(order);
    // Milestone 1: hand the order to the admin's stand-in backend (dashboard notification + stock).
    // Milestone 2: the server creates the order; a DB trigger notifies the admin and the webhook emails them.
    useAdminStore.getState().addOrder(order);
    // `paying` stays on: the success page empties the cart and resets this flow.
    router.push(routes.checkoutSuccess);
  };

  const steps = (
    <div ref={rootRef}>
      <StepSection
        step="contact"
        current={currentStep}
        title={t.steps.contact}
        onEdit={() => goTo("contact")}
        summary={
          <>
            {contact.email}
            <br />
            {contact.phone}
          </>
        }
      >
        <ContactStep
          initial={contact}
          onDone={(data) => {
            setContact(data);
            goTo("address");
          }}
        />
      </StepSection>

      <StepSection
        step="address"
        current={currentStep}
        title={t.steps.address}
        onEdit={() => goTo("address")}
        summary={address && <AddressLines address={address} />}
      >
        <AddressStep
          addresses={addresses}
          selectedId={address?.id ?? null}
          onSelect={setAddressId}
          onDone={() => goTo("delivery")}
          defaults={{ fullName: `${user.firstName} ${user.lastName}`.trim(), phone: contact.phone }}
        />
      </StepSection>

      <StepSection
        step="delivery"
        current={currentStep}
        title={t.steps.delivery}
        onEdit={() => goTo("delivery")}
        summary={
          <>
            {t.delivery.courier} · {formatPrice(fee)}
            <br />
            <span className="text-brand-mauve">{t.delivery.time}</span>
          </>
        }
      >
        <DeliveryStep fee={fee} onDone={() => goTo("payment")} />
      </StepSection>

      <StepSection
        step="payment"
        current={currentStep}
        title={t.steps.payment}
        onEdit={() => goTo("payment")}
        summary={sq.payment.methods[paymentMethod]}
      >
        <PaymentStep
          method={paymentMethod}
          onChange={setPaymentMethod}
          onDone={() => {
            trackPixel("AddPaymentInfo", pixelPayload(toPixelItems(items), { payment_type: paymentMethod }));
            goTo("review");
          }}
        />
      </StepSection>

      <StepSection step="review" current={currentStep} title={t.steps.review}>
        <p className="mb-6 text-[0.9375rem] text-brand-mauve">{t.review.intro}</p>
        <dl className="grid gap-5 border border-brand-burgundy/15 p-5 text-[0.875rem] leading-relaxed sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
          <div>
            <dt className="eyebrow mb-2 text-[0.6875rem] text-brand-mauve">{t.review.contact}</dt>
            <dd className="break-words">
              {contact.email}
              <br />
              {contact.phone}
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-2 text-[0.6875rem] text-brand-mauve">{t.review.shipTo}</dt>
            <dd>{address && <AddressLines address={address} />}</dd>
          </div>
          <div>
            <dt className="eyebrow mb-2 text-[0.6875rem] text-brand-mauve">{t.review.method}</dt>
            <dd>
              {t.delivery.courier} · {formatPrice(fee)}
              <br />
              <span className="text-brand-mauve">{t.delivery.time}</span>
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-2 text-[0.6875rem] text-brand-mauve">{t.review.payment}</dt>
            <dd>{sq.payment.methods[paymentMethod]}</dd>
          </div>
        </dl>

        <div className="mt-6 space-y-3">
          <CheckboxField
            label={t.review.terms}
            checked={terms}
            onChange={(e) => {
              setTerms(e.target.checked);
              if (e.target.checked) setTermsError(false);
            }}
            error={termsError ? sq.validation.terms : undefined}
          />
          {showDevTools && online && (
            <label className="flex items-center gap-3 border border-dashed border-brand-burgundy/40 px-3 py-2 text-[0.75rem]">
              <input type="checkbox" checked={simulateFail} onChange={(e) => setSimulateFail(e.target.checked)} className="accent-brand-burgundy" />
              {t.review.devFail}
            </label>
          )}
        </div>

        <button
          type="button"
          onClick={pay}
          disabled={paying}
          aria-busy={paying || undefined}
          className="label mt-7 flex h-14 w-full items-center justify-center gap-3 bg-brand-burgundy px-8 font-semibold text-brand-cream transition-colors duration-500 hover:bg-brand-mauve disabled:cursor-wait disabled:opacity-70"
        >
          {online && <PiLockSimpleLight className="h-4 w-4" aria-hidden />}
          {paying ? (online ? t.processing : t.placing) : online ? t.pay : t.placeOrder}
        </button>
        <p className="mt-3 text-center text-[0.75rem] text-brand-mauve">
          {paymentMethod === "kartele" ? t.review.cardRedirect : paymentMethod === "apple_pay" ? t.review.applePayRedirect : t.review.codNote}
        </p>
        <p role="status" className="sr-only">
          {paying ? (online ? t.processing : t.placing) : ""}
        </p>
      </StepSection>
    </div>
  );

  return (
    <CheckoutLayout items={items} subtotal={subtotal} fee={fee}>
      {steps}
    </CheckoutLayout>
  );
}

/* -------------------------------------------------------------------------- */
/* Layout + page                                                              */
/* -------------------------------------------------------------------------- */

/** Two columns on desktop (sticky summary on the right); collapsible summary above the steps on mobile. */
function CheckoutLayout({ items, subtotal, fee, children }: { items: CartItem[]; subtotal: number; fee: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const total = subtotal + fee;
  const summary = <OrderSummary lines={toLines(items)} subtotal={subtotal} shipping={fee} total={total} />;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-24">
      {/* Mobile / tablet: collapsible summary */}
      <div className="border-y border-brand-burgundy/15 lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-4 py-4"
        >
          <span className="label flex items-center gap-2 text-[0.6875rem] font-semibold">
            {open ? t.hideSummary : t.showSummary}
            <PiCaretDownLight className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden />
          </span>
          <span className="text-[1.0625rem]">{formatPrice(total)}</span>
        </button>
        <div id={panelId} hidden={!open} className="pb-6">
          {summary}
        </div>
      </div>

      <div className="min-w-0">{children}</div>

      {/* Desktop: sticky summary */}
      <aside aria-labelledby="checkout-summary-title" className="hidden lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:block lg:self-start">
        <div className="bg-brand-blush/50 p-8">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 id="checkout-summary-title" className="eyebrow text-[0.75rem]">
              {t.summary}
            </h2>
            <Link href={routes.cart} className="label link-underline text-[0.625rem]">
              {t.edit}
            </Link>
          </div>
          {summary}
        </div>
      </aside>
    </div>
  );
}

export function CheckoutPage({ demo }: { demo: DemoAccount }) {
  const hydrated = useHydrated();
  const { user, status } = useAuth();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectCartSubtotal);
  const completed = useCheckoutStore((s) => s.completed);
  const pendingClear = useCheckoutStore((s) => s.pendingClear);

  let body: React.ReactNode;
  if (!hydrated || status === "loading") {
    body = (
      <div aria-hidden className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="h-96 animate-pulse bg-brand-blush/40" />
        <div className="hidden h-96 animate-pulse bg-brand-blush/40 lg:block" />
      </div>
    );
  } else if (items.length === 0 && !pendingClear) {
    body = (
      <div className="py-10 text-center">
        <p className="text-xl">{t.emptyTitle}</p>
        <p className="mt-2 text-[0.9375rem] text-brand-mauve">{t.emptyBody}</p>
        <ButtonLink href={routes.shop} className="mt-8">
          {sq.cart.continueShopping}
        </ButtonLink>
      </div>
    );
  } else if (!user) {
    body = (
      <CheckoutLayout items={items} subtotal={subtotal} fee={shippingFee(subtotal)}>
        <CheckoutAuthGate demo={demo} onSuccess={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
      </CheckoutLayout>
    );
  } else {
    // Keyed by completed orders: after a purchase the next checkout starts from step 1.
    body = <CheckoutSteps key={`${user.id}-${completed}`} user={user} items={items} subtotal={subtotal} />;
  }

  return (
    <div className="container-site pt-8 pb-20 lg:pt-14 lg:pb-28">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 lg:mb-12">
        <h1 className="text-[2.25rem] leading-[1.1] lg:text-[3rem]">{t.title}</h1>
        <div className="flex items-center gap-5 text-[0.8125rem]">
          <span className="inline-flex items-center gap-1.5 text-brand-mauve">
            <PiLockSimpleLight className="h-4 w-4" aria-hidden />
            {t.secure}
          </span>
          <Link href={routes.cart} className="label link-underline text-[0.6875rem]">
            {t.backToCart}
          </Link>
        </div>
      </header>
      {body}
    </div>
  );
}
