"use client";

import Link from "next/link";
import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PiSignOutLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { RevealText } from "@/components/ui/RevealText";
import { routes } from "@/lib/routes";
import { useAuth, useSignOut } from "@/hooks/useAuth";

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

/** Marks a deliberate exit (sign out / delete), so the guard below doesn't redirect to /hyr meanwhile. */
export function markLeavingAccount() {
  leaving = true;
}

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
                className={`label block border-b-2 px-3 py-3 text-[0.8125rem] whitespace-nowrap transition-colors lg:border-b-0 lg:border-l-2 lg:px-4 ${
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
  const { user, status } = useAuth();
  const signOut = useSignOut();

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
    if (status === "unauthenticated" && !leaving) {
      router.replace(`${routes.login}?kthehu=${encodeURIComponent(pathname ?? routes.account)}`);
    }
  }, [status, pathname, router]);

  const logout = () => {
    markLeavingAccount();
    void signOut(routes.home);
  };

  // Guests never get here (the server redirects them); guests' wishlist is the drawer (WishlistDrawer).
  if (status === "loading" || !user) {
    return (
      <div className="container-site py-24 text-center" aria-busy="true">
        <p className="text-[1.25rem] text-brand-mauve">{sq.account.loading}</p>
      </div>
    );
  }

  return (
    <div className="container-site pt-10 pb-20 lg:pt-16 lg:pb-28">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-14">
        <div>
          <p className="eyebrow text-brand-mauve">{sq.account.title}</p>
          <RevealText as="h1" text={sq.account.greeting(user.firstName)} className="mt-3 text-[2.125rem] leading-tight lg:text-[3rem]" />
        </div>
        {/* Sign out sits in the header so it is visible on every screen size (the nav scrolls sideways on mobile). */}
        <button
          type="button"
          onClick={logout}
          className="label inline-flex h-11 items-center gap-2 border border-brand-burgundy/30 px-5 text-[0.8125rem] font-semibold transition-colors duration-300 hover:border-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream"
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

/** Account area wrapper: client guard (UX only; the server already checked, app/llogaria/layout.tsx) + side nav. */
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
        <h2 className="text-[1.625rem] leading-tight lg:text-[2rem]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
