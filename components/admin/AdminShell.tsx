"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  PiArrowCounterClockwiseLight,
  PiArrowSquareOutLight,
  PiBellLight,
  PiChatCircleTextLight,
  PiGearSixLight,
  PiListBulletsLight,
  PiListLight,
  PiPackageLight,
  PiSquaresFourLight,
  PiStackLight,
  PiTagLight,
} from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { showDevTools } from "@/lib/dev";
import { isAdminUser } from "@/lib/admin/access";
import { useAuth } from "@/hooks/useAuth";
import { unreadCount, useAdminStore } from "@/store/admin";
import { LogoHorizontal } from "@/components/brand/Logo";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Drawer } from "@/components/ui/Drawer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { NotificationList } from "./NotificationList";

const t = sq.admin;
const a = routes.admin;

const NAV = [
  { href: a.dashboard, label: t.nav.dashboard, icon: PiSquaresFourLight, exact: true },
  { href: a.orders, label: t.nav.orders, icon: PiListBulletsLight },
  { href: a.shipping, label: t.nav.shipping, icon: PiPackageLight },
  { href: a.products, label: t.nav.products, icon: PiTagLight },
  { href: a.stock, label: t.nav.stock, icon: PiStackLight },
  { href: a.reviews, label: t.nav.reviews, icon: PiChatCircleTextLight },
  { href: a.settings, label: t.nav.settings, icon: PiGearSixLight },
];

function NavLinks({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  const pendingReviews = useAdminStore((s) => s.reviews.filter((r) => r.status === "ne_pritje").length);
  const newOrders = useAdminStore((s) => s.orders.filter((o) => o.status === "e_re").length);
  const counts: Record<string, number> = { [a.orders]: newOrders, [a.reviews]: pendingReviews };
  return (
    <ul className="space-y-1">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname?.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onNavigate={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 text-[0.9375rem] transition-colors ${
                active ? "bg-brand-burgundy text-brand-cream" : "hover:bg-brand-blush/60"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden />
              <span className="flex-1">{label}</span>
              {counts[href] > 0 && (
                <span className={`min-w-6 rounded-full px-1.5 text-center text-[0.6875rem] ${active ? "bg-brand-cream text-brand-burgundy" : "bg-brand-burgundy text-brand-cream"}`}>
                  {counts[href]}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Admin CMS frame: access guard, sidebar (drawer on mobile), notification bell, cross-tab live updates. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status } = useAuth();
  const unread = useAdminStore(unreadCount);
  const resetDemo = useAdminStore((s) => s.resetDemo);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  // Live updates: an order placed (or review written) in another tab shows up here immediately.
  // Milestone 2: replaced by a Supabase Realtime subscription on admin_notifications.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "ap-admin-db") void useAdminStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Unread count in the browser tab title, so a new order is noticed from another tab.
  // Next.js rewrites <title> after each navigation, so re-apply the prefix whenever it changes.
  useEffect(() => {
    const apply = () => {
      const base = document.title.replace(/^\(\d+\)\s/, "");
      const next = unread ? `(${unread}) ${base}` : base;
      if (document.title !== next) document.title = next;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [unread]);

  if (status === "loading") {
    return (
      <p className="p-10 text-center text-sm text-brand-mauve" aria-busy="true">
        {t.access.checking}
      </p>
    );
  }

  if (!isAdminUser(user)) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <LogoHorizontal className="mx-auto h-10 w-auto" />
        <h1 className="mt-10 text-[1.75rem]">{t.access.title}</h1>
        <p className="mt-3 text-[0.9375rem] text-brand-mauve">{t.access.body}</p>
        <ButtonLink href={`${routes.login}?kthehu=${encodeURIComponent(pathname ?? a.dashboard)}`} className="mt-8">
          {t.access.login}
        </ButtonLink>
      </div>
    );
  }

  const sidebar = (onNavigate?: () => void) => (
    <nav aria-label={t.nav.label} className="flex h-full flex-col">
      <NavLinks pathname={pathname} onNavigate={onNavigate} />
      <div className="mt-auto space-y-1 border-t border-brand-burgundy/15 pt-4">
        <Link href={routes.home} target="_blank" className="flex items-center gap-3 px-3 py-2 text-[0.875rem] text-brand-mauve hover:text-brand-burgundy">
          <PiArrowSquareOutLight className="h-5 w-5" aria-hidden />
          {t.nav.viewShop}
        </Link>
        {showDevTools && (
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="flex w-full items-center gap-3 px-3 py-2 text-left text-[0.8125rem] text-brand-mauve hover:text-brand-burgundy"
          >
            <PiArrowCounterClockwiseLight className="h-5 w-5" aria-hidden />
            {t.resetDemo}
          </button>
        )}
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-brand-cream lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="hidden print:!hidden border-r border-brand-burgundy/15 bg-brand-cream lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-5">
        <Link href={a.dashboard} className="mb-8 block px-3 pt-2" aria-label={`${sq.site.name} · ${t.brand}`}>
          <LogoHorizontal className="h-8 w-auto" />
          <span className="eyebrow mt-2 block text-[0.625rem] text-brand-mauve">{t.brand}</span>
        </Link>
        {sidebar()}
      </aside>

      <div className="min-w-0">
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex h-14 print:hidden items-center justify-between gap-3 border-b border-brand-burgundy/15 bg-brand-cream/95 px-4 backdrop-blur lg:px-8">
          <button type="button" onClick={() => setMenuOpen(true)} className="inline-flex h-10 w-10 items-center justify-center lg:hidden" aria-label={t.nav.openMenu}>
            <PiListLight className="h-6 w-6" aria-hidden />
          </button>
          <p className="text-[0.8125rem] text-brand-mauve max-lg:hidden">{user?.email}</p>
          <button
            type="button"
            onClick={() => setBellOpen(true)}
            aria-haspopup="dialog"
            aria-label={t.notifications.bell(unread)}
            className="relative inline-flex h-10 w-10 items-center justify-center hover:opacity-70"
          >
            <PiBellLight className="h-6 w-6" aria-hidden />
            {unread > 0 && (
              <span aria-hidden className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-burgundy px-1 font-sans text-[0.625rem] text-brand-cream">
                {unread}
              </span>
            )}
          </button>
        </div>

        {showDevTools && <p className="border-b border-dashed print:hidden border-brand-burgundy/30 bg-brand-blush/50 px-4 py-2 text-[0.75rem] lg:px-8">{t.demoBanner}</p>}

        <div className="px-4 py-8 lg:px-8 lg:py-10">{children}</div>
      </div>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="left" title={t.brand}>
        {sidebar(() => setMenuOpen(false))}
      </Drawer>
      <ConfirmDialog
        open={resetOpen}
        title={t.resetDemo}
        body={t.resetDemoConfirm}
        confirmLabel={t.resetDemo}
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          setResetOpen(false);
          resetDemo();
          router.refresh();
        }}
      />
      <Drawer open={bellOpen} onClose={() => setBellOpen(false)} side="right" title={t.notifications.title}>
        <NotificationList onNavigate={() => setBellOpen(false)} />
      </Drawer>
    </div>
  );
}
