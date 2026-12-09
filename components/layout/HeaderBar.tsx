"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { PiListLight, PiMagnifyingGlassLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { LogoHorizontal } from "@/components/brand/Logo";
import { AccountLink, CartButton, WishlistLink, iconButton } from "./HeaderActions";
import { MobileMenu } from "./MobileMenu";
import { SearchPanel } from "./SearchPanel";
import { isActive, mainNav } from "./navigation";

/**
 * Header bar. `pathname` is null in the Suspense fallback (unknown during prerender).
 * On the homepage it is transparent over the hero ([data-hero] in Banner) and fills in
 * once the page has scrolled past half of the hero.
 */
function pastHalfHero(y: number) {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!hero) return y > 24;
  const top = hero.getBoundingClientRect().top + y;
  return y > top + hero.offsetHeight / 2;
}

export function HeaderBar({ pathname }: { pathname: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(pastHalfHero(y)));

  const overBanner = pathname === routes.home;
  // Opening the page part-way down (reload, back) has no scroll event yet.
  useEffect(() => {
    if (!overBanner) return;
    const raf = requestAnimationFrame(() => setScrolled(pastHalfHero(window.scrollY)));
    return () => cancelAnimationFrame(raf);
  }, [overBanner]);
  const transparent = overBanner && !scrolled && !searchOpen;

  return (
    <header
      // Negative margin on the homepage lets the Banner slide under the sticky header.
      className={`sticky top-0 z-50 ${overBanner ? "-mb-[var(--header-h)]" : ""}`}
    >
      <div
        // While transparent, a soft cream fade (::before) keeps the logo and links legible over the video.
        className={`relative border-b transition-[background-color,border-color] duration-500 ease-[var(--ease-soft)] before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-[160%] before:bg-gradient-to-b before:from-brand-cream/85 before:via-brand-cream/45 before:to-transparent before:transition-opacity before:duration-500 ${transparent ? "before:opacity-100" : "before:opacity-0"} ${
          transparent
            ? "border-transparent bg-transparent"
            : "border-brand-burgundy/15 bg-brand-cream"
        }`}
      >
        <div className="container-site relative grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {/* Left: menu + search (mobile) / main nav (desktop) */}
          <div className="flex items-center justify-self-start">
            <div className="-ml-2.5 flex items-center xl:hidden">
              <button
                type="button"
                className={iconButton}
                onClick={() => setMenuOpen(true)}
                aria-label={sq.header.openMenu}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                <PiListLight className="h-6 w-6" aria-hidden />
              </button>
              <button
                type="button"
                className={iconButton}
                onClick={() => setSearchOpen((o) => !o)}
                aria-label={sq.header.search}
                aria-expanded={searchOpen}
                aria-controls="site-search"
              >
                <PiMagnifyingGlassLight className="h-[1.35rem] w-[1.35rem]" aria-hidden />
              </button>
            </div>

            <nav aria-label={sq.header.mainNav} className="hidden xl:block">
              <ul className="flex items-center gap-7 wide:gap-9">
                {mainNav.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={`label link-underline text-[0.875rem] whitespace-nowrap ${active ? "font-semibold" : ""}`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Center: logo */}
          <Link href={routes.home} aria-label={sq.header.homeLink} className="block">
            <LogoHorizontal
              className="h-[1.25rem] w-auto min-[360px]:h-[1.4rem] min-[400px]:h-[1.6rem] sm:h-8 lg:h-10 wide:h-[2.75rem]"
              bowClassName="fill-brand-rose"
              textClassName="fill-brand-burgundy"
              title={sq.site.name}
            />
          </Link>

          {/* Right: actions */}
          <div className="-mr-2.5 flex items-center justify-self-end lg:mr-[-0.6rem] lg:gap-1">
            <button
              type="button"
              className={`${iconButton} max-xl:hidden`}
              onClick={() => setSearchOpen((o) => !o)}
              aria-label={sq.header.search}
              aria-expanded={searchOpen}
              aria-controls="site-search"
            >
              <PiMagnifyingGlassLight className="h-[1.35rem] w-[1.35rem]" aria-hidden />
            </button>
            <AccountLink className="max-sm:hidden" />
            {/* Very small phones (<360px): wishlist lives in the menu only */}
            <WishlistLink className="max-[359px]:hidden" />
            <CartButton />
          </div>
        </div>
      </div>

      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} />
    </header>
  );
}
