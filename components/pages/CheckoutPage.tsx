"use client";

import Link from "next/link";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PiCaretDownLight, PiCheckLight, PiLockSimpleLight, PiPlusLight, PiTruckLight } from "react-icons/pi";
import { SiApplepay } from "react-icons/si";
import { sq } from "@/content/sq";
import { RollText } from "@/components/ui/RollText";
import { RevealText } from "@/components/ui/RevealText";
import { routes } from "@/lib/routes";
import { shopConfig } from "@/lib/config";
import { useShopSettings } from "@/components/providers/ShopSettings";
import { formatPrice } from "@/lib/format";
import { availablePaymentMethods, formatShipping, shippingFee } from "@/lib/cart";
import { pixelPayload, trackPixel, type PixelItem } from "@/lib/analytics/meta-pixel";
import { checkoutContactSchema, type CheckoutContactInput } from "@/lib/validation/checkout";
import type { AddressInput } from "@/lib/validation/address";
import { useAuth } from "@/hooks/useAuth";
import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore } from "@/store/auth";
import { selectCartSubtotal, useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { placeGuestOrderAction, placeOrderAction, type PlaceOrderError } from "@/app/pagesa/actions";
import type { Address, CartItem, PaymentMethod, UserProfile } from "@/types/shop";
import { AddressForm } from "@/components/account/AddressForm";
import { CardMarks } from "@/components/checkout/PaymentMarks";
import { OrderSummary, type SummaryLine } from "@/components/checkout/OrderSummary";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CheckboxField, SubmitButton, TextField } from "@/components/ui/form";

const t = sq.checkout;

const STEPS = ["contact", "address", "delivery", "payment", "review"] as const;
type Step = (typeof STEPS)[number];

/** The first offered method; ?menyra=para-ne-dore (from the failed-payment page) preselects cash on delivery. */
function initialPaymentMethod(methods: PaymentMethod[]): PaymentMethod {
  const first = methods[0];
  if (typeof window === "undefined") return first;
  return new URLSearchParams(window.location.search).get("menyra") === "para-ne-dore" ? "para_ne_dore" : first;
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
    <section aria-labelledby={headingId} className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-b border-brand-burgundy/15 py-9 first:pt-2 lg:py-11">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.9375rem] ${
            state === "upcoming" ? "border border-brand-burgundy/25 text-brand-burgundy/50" : "bg-brand-burgundy text-brand-cream"
          }`}
        >
          {state === "done" ? <PiCheckLight className="h-4 w-4" /> : index + 1}
        </span>
        <h2
          id={headingId}
          tabIndex={-1}
          data-step-heading={step}
          className={`flex-1 text-[1.375rem] leading-tight focus:outline-none lg:text-[1.625rem] ${state === "upcoming" ? "text-brand-burgundy/45" : ""}`}
        >
          <span className="sr-only">{t.stepLabel(index + 1, STEPS.length)}: </span>
          {title}
        </h2>
        {state === "done" && onEdit && (
          <button type="button" onClick={onEdit} className="label link-underline shrink-0 text-[0.8125rem]">
            {t.edit}
            <span className="sr-only">: {title}</span>
          </button>
        )}
      </div>
      {state === "done" && summary && <div className="mt-4 pl-12 text-[1.25rem] leading-relaxed text-brand-burgundy/80">{summary}</div>}
      {state === "active" && <div className="mt-7 sm:pl-12">{children}</div>}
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
      className="press group label mt-7 h-12 bg-brand-burgundy px-8 font-semibold text-brand-cream transition-colors duration-500 hover:bg-brand-mauve disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-full"
    >
      <RollText text={t.continue} />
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
      <p className="mb-6 text-[1.25rem] text-brand-mauve">{t.contact.intro}</p>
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
        <p className="mb-6 text-[1.25rem] text-brand-mauve">{addresses.length === 0 ? t.address.none : t.address.savedNote}</p>
        <AddressForm
          initial={{ ...defaults, isDefault: addresses.length === 0 }}
          hideDefault={addresses.length === 0}
          submitLabel={t.address.saveAndUse}
          onCancel={addresses.length > 0 ? () => setAdding(false) : undefined}
          onSubmit={async (data) => {
            const saved = await addAddress(data);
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
      <legend className="mb-5 text-[1.25rem] text-brand-mauve">{t.address.choose}</legend>
      <div className="grid gap-3 md:grid-cols-2">
        {sorted.map((a) => (
          <RadioCard key={a.id} name="checkout-address" checked={selectedId === a.id} onChange={() => onSelect(a.id)}>
            <span className="flex items-start justify-between gap-3 text-[1.25rem]">
              {a.fullName}
              {a.isDefault && (
                <span className="shrink-0 bg-brand-blush px-2 py-0.5 text-[1rem] tracking-[0.14em] uppercase">{sq.account.addresses.default}</span>
              )}
            </span>
            <span className="mt-2 block text-[1.25rem] leading-relaxed text-brand-burgundy/75">
              {a.street}
              <br />
              {a.postalCode ? `${a.postalCode} ` : ""}
              {a.city} · {a.phone}
            </span>
          </RadioCard>
        ))}
      </div>
      <button type="button" onClick={() => setAdding(true)} className="label mt-5 inline-flex items-center gap-2 text-[0.8125rem] font-semibold">
        <PiPlusLight className="h-4 w-4" aria-hidden />
        {t.address.addNew}
      </button>
      <div>
        <ContinueButton disabled={!selectedId} onClick={onDone} />
      </div>
    </fieldset>
  );
}

/** Guest: one address for this order, kept in the checkout only (never saved). */
function GuestAddressStep({ initial, onDone }: { initial: Partial<AddressInput>; onDone: (data: AddressInput) => void }) {
  return (
    <div>
      <p className="mb-6 text-[1.25rem] text-brand-mauve">{t.address.guest}</p>
      <AddressForm initial={initial} hideDefault submitLabel={t.continue} onSubmit={onDone} />
    </div>
  );
}

/** One delivery option (free from the threshold up): nothing to choose, just confirm. */
function DeliveryStep({ fee, onDone }: { fee: number; onDone: () => void }) {
  return (
    <div>
      <p className="mb-5 text-[1.25rem] text-brand-mauve">{t.delivery.intro}</p>
      <div className="flex gap-4 border border-brand-burgundy bg-brand-blush/30 p-5">
        <PiTruckLight className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline justify-between gap-4 text-[1.25rem]">
            <span>{t.delivery.courier}</span>
            <span>{formatShipping(fee)}</span>
          </p>
          <p className="mt-1 text-[1.25rem] text-brand-mauve">{t.delivery.time}</p>
          <p className="mt-1 text-[1.25rem] text-brand-mauve">{t.delivery.kosovoOnly}</p>
        </div>
      </div>
      <ContinueButton onClick={onDone} />
    </div>
  );
}

function PaymentStep({
  methods,
  method,
  onChange,
  onDone,
}: {
  /** Cash on delivery only while card payments are off (settings.card_payments_enabled). No installments. */
  methods: PaymentMethod[];
  method: PaymentMethod;
  onChange: (m: PaymentMethod) => void;
  onDone: () => void;
}) {
  const copy: Record<PaymentMethod, { label: string; note: string; extra?: React.ReactNode }> = {
    kartele: {
      label: t.payment.card,
      note: t.payment.cardNote,
      extra: (
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.25rem] text-brand-burgundy/80">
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
      <legend className="mb-5 text-[1.25rem] text-brand-mauve">{t.payment.choose}</legend>
      <div className="grid gap-3">
        {methods.map((m) => (
          <RadioCard key={m} name="checkout-payment" checked={method === m} onChange={() => onChange(m)}>
            <span className="block text-[1.25rem]">{copy[m].label}</span>
            {copy[m].extra}
            <span className="mt-2 block text-[1.25rem] leading-relaxed text-brand-mauve">{copy[m].note}</span>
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

/** `user` null = guest: typed address, cash on delivery only, simple bot checks (placeGuestOrderAction). */
function CheckoutSteps({ user, items, subtotal }: { user: UserProfile | null; items: CartItem[]; subtotal: number }) {
  const router = useRouter();
  const addresses = useAuthStore((s) => s.addresses);
  const placeOrder = useCheckoutStore((s) => s.placeOrder);
  const rootRef = useRef<HTMLDivElement>(null);
  const settings = useShopSettings();
  const methods: PaymentMethod[] = user ? availablePaymentMethods(settings) : ["para_ne_dore"];
  const trapRef = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);

  const [step, setStep] = useState<Step>("contact");
  const [contact, setContact] = useState<CheckoutContactInput>({ email: user?.email ?? "", phone: user?.phone ?? "" });
  const [addressId, setAddressId] = useState<string | null>(() => (addresses.find((a) => a.isDefault) ?? addresses[0])?.id ?? null);
  const [guestAddress, setGuestAddress] = useState<AddressInput | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(() => initialPaymentMethod(methods));
  const [terms, setTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [paying, setPaying] = useState(false);
  const [orderError, setOrderError] = useState<PlaceOrderError | null>(null);
  const clearCart = useCartStore((s) => s.clear);
  const finalizeCheckout = useCheckoutStore((s) => s.finalize);

  // A removed address can't stay selected.
  const savedAddress = addresses.find((a) => a.id === addressId) ?? null;
  const address = user ? savedAddress : guestAddress;
  const fee = shippingFee(subtotal, settings);
  const online = paysOnline(paymentMethod);

  // Meta Pixel: checkout started (once per checkout run; no-op without marketing consent).
  const initialItems = useRef(items);
  useEffect(() => {
    openedAt.current = performance.now();
  }, []);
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
    setOrderError(null);
    // The server re-reads prices, shipping and stock (place_order), creates the order in the shared
    // orders table and returns where to send the customer next (Zana's shop, see app/pagesa/actions.ts).
    const lines = items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
    const request =
      user && savedAddress
        ? placeOrderAction({ items: lines, addressId: savedAddress.id, paymentMethod, contact })
        : guestAddress &&
          placeGuestOrderAction({
            items: lines,
            address: guestAddress,
            contact,
            trap: trapRef.current?.value ?? "",
            elapsedMs: performance.now() - openedAt.current,
          });
    const result = await Promise.resolve(request).catch(() => null);
    if (!result?.ok) {
      setOrderError(result?.error ?? "generic");
      setPaying(false);
      return;
    }
    placeOrder(result.order);
    if (result.redirectUrl) {
      // Leaving the site: empty the cart now (the success page won't run), then go to her shop.
      if (finalizeCheckout()) clearCart();
      window.location.assign(result.redirectUrl);
      return;
    }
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
        {user ? (
          <AddressStep
            addresses={addresses}
            selectedId={savedAddress?.id ?? null}
            onSelect={setAddressId}
            onDone={() => goTo("delivery")}
            defaults={{ fullName: `${user.firstName} ${user.lastName}`.trim(), phone: contact.phone }}
          />
        ) : (
          <GuestAddressStep
            initial={guestAddress ?? { phone: contact.phone }}
            onDone={(data) => {
              setGuestAddress(data);
              goTo("delivery");
            }}
          />
        )}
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
          methods={methods}
          method={paymentMethod}
          onChange={setPaymentMethod}
          onDone={() => {
            trackPixel("AddPaymentInfo", pixelPayload(toPixelItems(items), { payment_type: paymentMethod }));
            goTo("review");
          }}
        />
      </StepSection>

      <StepSection step="review" current={currentStep} title={t.steps.review}>
        <p className="mb-6 text-[1.25rem] text-brand-mauve">{t.review.intro}</p>
        <dl className="grid gap-5 border border-brand-burgundy/15 p-5 text-[1.25rem] leading-relaxed sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
          <div>
            <dt className="eyebrow mb-2 text-[1rem] text-brand-mauve">{t.review.contact}</dt>
            <dd className="break-words">
              {contact.email}
              <br />
              {contact.phone}
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-2 text-[1rem] text-brand-mauve">{t.review.shipTo}</dt>
            <dd>{address && <AddressLines address={address} />}</dd>
          </div>
          <div>
            <dt className="eyebrow mb-2 text-[1rem] text-brand-mauve">{t.review.method}</dt>
            <dd>
              {t.delivery.courier} · {formatPrice(fee)}
              <br />
              <span className="text-brand-mauve">{t.delivery.time}</span>
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-2 text-[1rem] text-brand-mauve">{t.review.payment}</dt>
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
          {/* Hidden from people, screen readers and the Tab key; a name browsers don't autofill. */}
          {!user && (
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <input ref={trapRef} type="text" name="order_reference_2" tabIndex={-1} autoComplete="off" defaultValue="" />
            </div>
          )}
          {orderError && (
            <p role="alert" className="border border-brand-burgundy/30 bg-brand-blush/40 px-4 py-3 text-[1.25rem] text-brand-burgundy">
              {t.orderErrors[orderError]}
              {(orderError === "out_of_stock" || orderError === "unavailable" || orderError === "invalid" || orderError === "guest_limit") && (
                <>
                  {" "}
                  <Link href={routes.cart} className="link-underline">
                    {t.orderErrors.backToCart}
                  </Link>
                </>
              )}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={pay}
          disabled={paying}
          aria-busy={paying || undefined}
          className="press group label mt-7 flex h-14 w-full items-center justify-center gap-3 bg-brand-burgundy px-8 font-semibold text-brand-cream transition-colors duration-500 hover:bg-brand-mauve disabled:cursor-wait disabled:opacity-70"
        >
          {online && <PiLockSimpleLight className="h-4 w-4" aria-hidden />}
          <RollText text={paying ? (online ? t.processing : t.placing) : online ? t.pay : t.placeOrder} />
        </button>
        <p className="mt-3 text-center text-[1rem] text-brand-mauve">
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
          <span className="label flex items-center gap-2 text-[0.8125rem] font-semibold">
            {open ? t.hideSummary : t.showSummary}
            <PiCaretDownLight className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden />
          </span>
          <span className="text-[1.25rem]">{formatPrice(total)}</span>
        </button>
        <div id={panelId} hidden={!open} className="pt-2 pb-7">
          {summary}
        </div>
      </div>

      <div className="min-w-0">{children}</div>

      {/* Desktop: sticky summary */}
      <aside aria-labelledby="checkout-summary-title" className="hidden lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:block lg:self-start">
        <div className="bg-brand-blush/50 p-8">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 id="checkout-summary-title" className="eyebrow text-[1rem]">
              {t.summary}
            </h2>
            <Link href={routes.cart} className="label link-underline text-[0.75rem]">
              {t.edit}
            </Link>
          </div>
          {summary}
        </div>
      </aside>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div aria-hidden className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="h-96 animate-pulse bg-brand-blush/40" />
      <div className="hidden h-96 animate-pulse bg-brand-blush/40 lg:block" />
    </div>
  );
}

function CheckoutBody() {
  const hydrated = useHydrated();
  const { user, status } = useAuth();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectCartSubtotal);
  const completed = useCheckoutStore((s) => s.completed);
  const pendingClear = useCheckoutStore((s) => s.pendingClear);
  const router = useRouter();
  // Chosen on the sign-in page ("Vazhdo si guest"). A signed-in shopper always gets the account checkout.
  const guest = useSearchParams().get("mysafir") === "1";
  const signedOut = hydrated && status !== "loading" && !user && !guest;

  // Neither signed in nor a guest: to the sign-in page. proxy.ts already does this before the page loads;
  // this covers a session that ends while the page is open. The cart (localStorage) is kept, and the
  // login page returns here (?kthehu=, checked by safeReturnPath).
  useEffect(() => {
    if (signedOut) router.replace(`${routes.login}?kthehu=${encodeURIComponent(window.location.pathname + window.location.search)}`);
  }, [signedOut, router]);

  if (!hydrated || status === "loading" || signedOut) return <CheckoutSkeleton />;
  if (items.length === 0 && !pendingClear) {
    return (
      <div className="py-10 text-center">
        <p className="text-[1.375rem]">{t.emptyTitle}</p>
        <p className="mt-2 text-[1.25rem] text-brand-mauve">{t.emptyBody}</p>
        <ButtonLink href={routes.shop} className="mt-8">
          {sq.cart.continueShopping}
        </ButtonLink>
      </div>
    );
  }
  // Said before the first step, not after the last one. The server checks it again.
  if (!user && items.reduce((n, i) => n + i.quantity, 0) > shopConfig.guestMaxPieces) {
    return (
      <div className="py-10 text-center">
        <p className="mx-auto max-w-xl text-[1.375rem]">{t.orderErrors.guest_limit}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <ButtonLink href={routes.cart}>{t.orderErrors.backToCart}</ButtonLink>
          <ButtonLink href={`${routes.login}?kthehu=${encodeURIComponent(routes.checkout)}`} variant="outline">
            {sq.auth.login.submit}
          </ButtonLink>
        </div>
      </div>
    );
  }
  // Keyed by completed orders: after a purchase the next checkout starts from step 1.
  return <CheckoutSteps key={`${user?.id ?? "guest"}-${completed}`} user={user} items={items} subtotal={subtotal} />;
}

export function CheckoutPage() {
  return (
    <div className="intro container-site pt-8 pb-20 max-md:px-6 sm:max-md:px-10 lg:pt-14 lg:pb-28">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 lg:mb-12">
        <RevealText as="h1" text={t.title} className="text-[2.5rem] leading-[1.1] lg:text-[3.25rem]" />
        <div className="flex items-center gap-5 text-[1.25rem]">
          <span className="inline-flex items-center gap-1.5 text-brand-mauve">
            <PiLockSimpleLight className="h-4 w-4" aria-hidden />
            {t.secure}
          </span>
          <Link href={routes.cart} className="tap-target label link-underline text-[0.8125rem]">
            {t.backToCart}
          </Link>
        </div>
      </header>
      {/* useSearchParams needs a boundary; the heading stays static. */}
      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutBody />
      </Suspense>
    </div>
  );
}
