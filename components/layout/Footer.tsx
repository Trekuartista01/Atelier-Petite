import Link from "next/link";
import { cacheLife } from "next/cache";
import { PiInstagramLogoLight, PiFacebookLogoLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { shopConfig } from "@/lib/config";
import { getShopSettings } from "@/lib/data/settings";
import { LogoStacked } from "@/components/brand/Logo";
import { AcceptedPayments } from "@/components/checkout/PaymentMarks";
import { CookieSettingsButton } from "./CookieSettingsButton";
import { footerNav, type NavLink } from "./navigation";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{sq.footer.copyright(new Date().getFullYear())}</>;
}

function FooterColumn({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <div>
      <h2 className="text-[0.6875rem] tracking-[0.2em] text-brand-blush uppercase">{title}</h2>
      <ul className="mt-5 space-y-3 lg:mt-7">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="link-underline text-[0.9375rem]">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function Footer() {
  const shopSettings = await getShopSettings();
  return (
    <footer>
      <div className="bg-brand-burgundy text-brand-cream">
        {/* Bottom padding keeps the last row clear of the floating scroll-to-top button. */}
        <div className="rise-on-view container-site pt-16 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:gap-20">
            <div className="max-w-sm">
              <Link href={routes.home} aria-label={sq.header.homeLink} className="inline-block">
                <LogoStacked className="h-[5.5rem] w-auto" bowClassName="fill-brand-cream" textClassName="fill-brand-cream" title={sq.site.name} />
              </Link>
              <p className="mt-6 text-[0.9375rem] leading-relaxed text-brand-cream/90">{sq.footer.about}</p>
              <ul className="mt-6 space-y-2 text-[0.9375rem]">
                <li>
                  <a href={`mailto:${shopConfig.contact.email}`} className="link-underline">
                    {shopConfig.contact.email}
                  </a>
                </li>
                <li>
                  <a href={`tel:${shopConfig.contact.phone.replace(/\s/g, "")}`} className="link-underline">
                    {shopConfig.contact.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={shopConfig.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={sq.footer.instagramLabel}
                    className="inline-flex items-center gap-2"
                  >
                    <PiInstagramLogoLight className="h-5 w-5" aria-hidden />
                    <span className="link-underline">@{shopConfig.contact.instagram}</span>
                  </a>
                  <br />
                  <a
                    href={shopConfig.contact.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Facebook ${shopConfig.contact.facebook} profile`}
                    className="inline-flex items-center gap-2"
                  >
                    <PiFacebookLogoLight className="h-5 w-5" aria-hidden />
                    <span className="link-underline">@{shopConfig.contact.facebook}</span>
                  </a>
                </li>
              </ul>
            </div>

            <nav aria-label={sq.footer.brandHeading} className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:gap-x-16 xl:gap-x-24">
              <FooterColumn title={sq.footer.shopHeading} links={footerNav.shop} />
              <FooterColumn title={sq.footer.helpHeading} links={footerNav.help} />
              <FooterColumn title={sq.footer.brandHeading} links={footerNav.brand} />
            </nav>
          </div>

          <AcceptedPayments card={shopSettings.cardPaymentsEnabled} applePay={shopSettings.applePayEnabled} className="mt-14 text-[0.8125rem] text-brand-cream/75 lg:mt-16" />

          <div className="mt-6 flex flex-col gap-4 border-t border-brand-cream/40 pt-6 text-[0.8125rem] sm:flex-row sm:items-center sm:justify-between">
            <p>
              <CopyrightYear /> <span aria-hidden>·</span> {sq.footer.city}
            </p>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {footerNav.legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="tap-target link-underline" />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
