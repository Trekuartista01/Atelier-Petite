import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import Link from "next/link";
import { getShopSettings } from "@/lib/data/settings";
import { formatPrice, formatPriceShort } from "@/lib/format";
import { InfoPageLayout, InfoSections } from "@/components/info/InfoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd } from "@/lib/seo/jsonld";
import { MeasureTips, SizeGuideTable } from "@/components/product/SizeGuideTable";
import { CookieSettingsButton } from "@/components/layout/CookieSettingsButton";
import { Accordion } from "@/components/ui/Accordion";
import { buttonClasses } from "@/components/ui/ButtonLink";

const t = sq.info;

/** /udhezuesi-i-madhesive */
export function SizeGuidePage() {
  return (
    <InfoPageLayout current={routes.sizeGuide} eyebrow={t.sizeGuide.eyebrow} title={t.sizeGuide.title} intro={t.sizeGuide.intro}>
      <h2 className="mb-6 text-[1.5rem] leading-snug lg:text-[1.75rem]">{t.sizeGuide.tableHeading}</h2>
      <SizeGuideTable />
      <div className="mt-14 grid gap-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <MeasureTips />
        <p className="text-[1.25rem] leading-[1.8] text-brand-mauve sm:pt-8">{t.sizeGuide.help}</p>
      </div>
    </InfoPageLayout>
  );
}

/** /dergesa: the fee reads the shop settings so it always matches cart and checkout. */
export async function ShippingPage() {
  const shopSettings = await getShopSettings();
  const s = t.shipping;
  const columns = [s.columns.courier, s.columns.area, s.columns.fee, s.columns.time];
  return (
    <InfoPageLayout current={routes.shipping} eyebrow={s.eyebrow} title={s.title} intro={s.intro}>
      <section aria-labelledby="shipping-methods" className="mb-14">
        <h2 id="shipping-methods" className="text-[1.5rem] leading-snug lg:text-[1.75rem]">
          {s.tableHeading}
        </h2>
        <span aria-hidden className="mt-4 block h-px w-6 bg-brand-rose" />
        <div className="-mx-5 mt-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full border-collapse text-left text-[1.25rem]">
          <caption className="sr-only">{s.tableCaption}</caption>
          <thead>
            <tr className="border-b border-brand-burgundy/30">
              {columns.map((c) => (
                <th key={c} scope="col" className="py-3 pr-4 text-[1rem] font-semibold tracking-[0.1em] uppercase last:pr-0">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-brand-burgundy/10 align-top">
              <th scope="row" className="py-4 pr-4 font-normal">
                {sq.checkout.delivery.courier}
              </th>
              <td className="py-4 pr-4 text-brand-burgundy/85">{s.area}</td>
              <td className="py-4 pr-4 whitespace-nowrap text-brand-burgundy/85">{formatPrice(shopSettings.shippingFee)}</td>
              <td className="py-4 text-brand-burgundy/85">{sq.checkout.delivery.time}</td>
            </tr>
          </tbody>
        </table>
        </div>
        <p className="mt-5 text-[1.25rem] text-brand-mauve italic">{s.feeNote(shopSettings.freeShippingThreshold != null ? formatPriceShort(shopSettings.freeShippingThreshold) : null)}</p>
      </section>
      <InfoSections sections={s.sections} />
    </InfoPageLayout>
  );
}

/** /nderrimet: exchanges only (no refunds unless the law requires one). */
export function ExchangesPage() {
  const s = t.exchanges;
  return (
    <InfoPageLayout current={routes.exchanges} eyebrow={s.eyebrow} title={s.title} intro={s.intro}>
      <InfoSections sections={s.sections} />
    </InfoPageLayout>
  );
}

/** /pyetje-te-shpeshta: grouped accordions. */
export function FaqPage() {
  const s = t.faq;
  return (
    <InfoPageLayout current={routes.faq} eyebrow={s.eyebrow} title={s.title} intro={s.intro}>
      <JsonLd data={faqJsonLd(s.groups.flatMap((g): readonly { q: string; a: string }[] => g.items))} />
      <div className="space-y-14">
        {s.groups.map((g, gi) => (
          <section key={g.title} aria-labelledby={`faq-group-${gi}`}>
            <h2 id={`faq-group-${gi}`} className="mb-4 text-[1.5rem] leading-snug lg:text-[1.75rem]">
              {g.title}
            </h2>
            <Accordion
              headingLevel={3}
              items={g.items.map((item, i) => ({
                id: `q${i}`,
                title: item.q,
                content: (
                  <>
                    <p className="text-brand-burgundy/85">{item.a}</p>
                    {"link" in item && (
                      <Link href={routes[item.link]} className="label link-underline mt-4 inline-block text-[0.8125rem]">
                        {t.links[item.link]}
                      </Link>
                    )}
                  </>
                ),
              }))}
            />
          </section>
        ))}
      </div>
    </InfoPageLayout>
  );
}

/** /politika-e-privatesise */
export function PrivacyPage() {
  const s = t.privacy;
  return (
    <InfoPageLayout current={routes.privacy} eyebrow={s.eyebrow} title={s.title} intro={s.intro} updated={s.updated}>
      <InfoSections sections={s.sections} />
    </InfoPageLayout>
  );
}

/** /kushtet-e-perdorimit */
export function TermsPage() {
  const s = t.terms;
  return (
    <InfoPageLayout current={routes.terms} eyebrow={s.eyebrow} title={s.title} intro={s.intro} updated={s.updated}>
      <InfoSections sections={s.sections} />
    </InfoPageLayout>
  );
}

/** /politika-e-cookies: includes a button that reopens the consent settings. */
export function CookiePolicyPage() {
  const s = t.cookies;
  return (
    <InfoPageLayout current={routes.cookies} eyebrow={s.eyebrow} title={s.title} intro={s.intro} updated={s.updated}>
      <InfoSections sections={s.sections} />
      <section aria-labelledby="cookie-manage" className="mt-12 border-t border-brand-burgundy/15 pt-10">
        <h2 id="cookie-manage" className="text-[1.5rem] leading-snug">
          {s.manageTitle}
        </h2>
        <p className="mt-3 text-[1.25rem] text-brand-burgundy/85">{s.manageBody}</p>
        <CookieSettingsButton className={buttonClasses("primary", "mt-6")} roll />
      </section>
    </InfoPageLayout>
  );
}
