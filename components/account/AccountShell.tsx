"use client";

import Link from "next/link";
import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PiSignOutLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { useAuth } from "@/hooks/useAuth";
import { useCartStore } from "@/store/cart";

const nav = [
  { href: routes.account, label: sq.account.nav.profile, exact: true },
  { href: routes.orders, label: sq.account.nav.orders },
  { href: routes.addresses, label: sq.account.nav.addresses },
  { href: routes.wishlist, label: sq.account.nav.wishlist },
];

/**
 * Set while the user deliberately leaves the account (logout / delete), so the guard
 * doesn't race the navigation home with a redirect to /hyr.
 */
let leaving = false;

/** Sign out (or delete) and go home without triggering the login redirect. */
export function leaveAccount(router: ReturnType<typeof useRouter>, action: () => void, to: string = routes.home) {
  leaving = true;
  router.push(to);
  action();
}

/** The wishlist works without an account; every other account page needs one. */
const isPublic = (pathname: string | null) => pathname === routes.wishlist;

function AccountNav({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label={sq.account.nav.label}>
      <ul className="-mx-5 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:-mx-8 md:px-8 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
        {nav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`label block border-b-2 px-3 py-3 text-[0.6875rem] whitespace-nowrap transition-colors lg:border-b-0 lg:border-l-2 lg:px-4 ${
                  active ? "border-brand-burgundy font-semibold" : "border-transparent text-brand-burgundy/70 hover:text-brand-burgundy"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, signOut } = useAuth();
  const closeCart = useCartStore((s) => s.closeCart);
  const publicPage = isPublic(pathname);

  // Once the account area is hidden/unmounted (navigation away finished), re-arm the guard.
  useEffect(
    () => () => {
      leaving = false;
    },
    [],
  );

  // Guard: send logged-out visitors to /hyr and bring them back afterwards.
  useEffect(() => {
    if (status === "authenticated") leaving = false;
    if (status === "unauthenticated" && !publicPage && !leaving) {
      router.replace(`${routes.login}?kthehu=${encodeURIComponent(pathname ?? routes.account)}`);
    }
  }, [status, publicPage, pathname, router]);

  const logout = () =>
    leaveAccount(router, () => {
      signOut();
      closeCart();
    });

  if (status === "loading" || (status === "unauthenticated" && !publicPage)) {
    return (
      <div className="container-site py-24 text-center" aria-busy="true">
        <p className="text-sm text-brand-mauve">{sq.account.loading}</p>
      </div>
    );
  }

  // Logged-out wishlist: plain page, no account chrome.
  if (!user) {
    return (
      <div className="container-site pt-12 pb-20 lg:pt-20 lg:pb-28">
        <h1 className="mb-10 text-center text-[2.25rem] leading-[1.1] lg:text-[3.25rem]">{sq.wishlist.title}</h1>
        {children}
      </div>
    );
  }

  return (
    <div className="container-site pt-10 pb-20 lg:pt-16 lg:pb-28">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-14">
        <div>
          <p className="eyebrow text-brand-mauve">{sq.account.title}</p>
          <h1 className="mt-3 text-[2rem] leading-tight lg:text-[2.75rem]">{sq.account.greeting(user.firstName)}</h1>
        </div>
        {/* Sign out sits in the header so it is visible on every screen size (the nav scrolls sideways on mobile). */}
        <button
          type="button"
          onClick={logout}
          className="label inline-flex h-11 items-center gap-2 border border-brand-burgundy/30 px-5 text-[0.6875rem] font-semibold transition-colors duration-300 hover:border-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream"
        >
          <PiSignOutLight className="h-4 w-4" aria-hidden />
          {sq.account.nav.logout}
        </button>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-24">
        <div className="min-w-0 border-b border-brand-burgundy/15 lg:border-b-0">
          <AccountNav pathname={pathname} />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

/** Account area wrapper: mock-auth guard + side nav. */
export function AccountShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="container-site py-24" aria-busy="true" />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

/** Section title used inside account pages. */
export function AccountSection({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-brand-burgundy/15 pb-4 lg:mb-8">
        <h2 className="text-[1.5rem] leading-tight lg:text-[1.875rem]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
