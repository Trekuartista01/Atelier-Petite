import Link from "next/link";
import { cacheLife } from "next/cache";
import { FiInstagram } from "react-icons/fi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { shopConfig } from "@/lib/config";
import { LogoStacked } from "@/components/brand/Logo";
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
      <h2 className="text-[0.8125rem] tracking-[0.2em] text-brand-pink uppercase">{title}</h2>
      <ul className="mt-5 space-y-3 lg:mt-7">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="link-underline text-[1.25rem]">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-brand-burgundy text-brand-cream">
      <div className="rise-on-view container-site pt-16 pb-20 lg:pt-[5rem] lg:pb-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <div className="max-w-sm">
            <Link href={routes.home} aria-label={sq.header.homeLink} className="inline-block">
              <LogoStacked className="h-[5.5rem] w-auto" bowClassName="fill-white" textClassName="fill-white" title={sq.site.name} />
            </Link>
            <p className="mt-6 text-[1.25rem] leading-relaxed">{sq.footer.about}</p>
            <a
              href={shopConfig.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={sq.footer.instagramLabel}
              className="tap-target mt-6 inline-flex items-center gap-2.5 text-[1.25rem]"
            >
              <FiInstagram className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              <span className="link-underline">@{shopConfig.contact.instagram}</span>
            </a>
          </div>

          <nav aria-label={sq.footer.brandHeading} className="grid grid-cols-2 gap-x-8 gap-y-10 sm:flex sm:justify-between sm:gap-x-8 lg:gap-x-16 xl:gap-x-24">
            <FooterColumn title={sq.footer.shopHeading} links={footerNav.shop} />
            <FooterColumn title={sq.footer.helpHeading} links={footerNav.help} />
            <FooterColumn title={sq.footer.brandHeading} links={footerNav.brand} />
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-brand-cream/90 pt-8 text-[1.25rem] sm:flex-row sm:items-center sm:justify-between lg:mt-[3.5rem] lg:pt-8">
          <p>
            <CopyrightYear /> <span aria-hidden className="mx-0.5">·</span> {sq.footer.city}
          </p>
          <ul className="flex flex-wrap items-center gap-y-2">
            {footerNav.legal.map((l) => (
              <li key={l.href} className="flex items-center">
                <Link href={l.href} className="link-underline">
                  {l.label}
                </Link>
                <span aria-hidden className="mx-2.5">·</span>
              </li>
            ))}
            <li>
              <CookieSettingsButton className="tap-target link-underline" />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
