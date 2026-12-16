import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";

export interface NavLink {
  label: string;
  href: string;
}

/** Menu behind the header's two-line button (all screen sizes). */
export const mobileNav: NavLink[] = [
  { label: sq.nav.home, href: routes.home },
  { label: sq.nav.collections, href: routes.collections },
  { label: sq.nav.shop, href: routes.shop },
  { label: sq.nav.about, href: routes.about },
  { label: sq.nav.contact, href: routes.contact },
];

export const footerNav = {
  shop: [
    { label: sq.nav.home, href: routes.home },
    { label: sq.nav.collections, href: routes.collections },
    { label: sq.nav.shop, href: routes.shop },
    { label: sq.nav.about, href: routes.about },
  ],
  help: [
    { label: sq.footer.helpLinks.shipping, href: routes.shipping },
    { label: sq.footer.helpLinks.exchanges, href: routes.exchanges },
    { label: sq.footer.helpLinks.sizeGuide, href: routes.sizeGuide },
    { label: sq.footer.helpLinks.faq, href: routes.faq },
  ],
  brand: [
    { label: sq.footer.brandLinks.about, href: routes.about },
    { label: sq.footer.brandLinks.contact, href: routes.contact },
  ],
  legal: [
    { label: sq.footer.legal.terms, href: routes.terms },
    { label: sq.footer.legal.privacy, href: routes.privacy },
  ],
} satisfies Record<string, NavLink[]>;

/**
 * Is `href` the current section? Links with a query (e.g. ?kategoria=…) are never marked,
 * since reading search params here would make the whole header dynamic.
 */
export function isActive(pathname: string | null, href: string): boolean {
  if (!pathname || href.includes("?")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
