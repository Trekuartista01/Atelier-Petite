"use client";

import Link from "next/link";
import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiHeartLight, PiInstagramLogoLight, PiUserLight, PiXLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { shopConfig } from "@/lib/config";
import { useDialog } from "@/hooks/useDialog";
import { useWishlistStore } from "@/store/wishlist";
import { LogoHorizontal } from "@/components/brand/Logo";
import { isActive, mobileNav } from "./navigation";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  pathname: string | null;
}

const ease = [0.22, 1, 0.36, 1] as const;

export function MobileMenu({ open, onClose, pathname }: MobileMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(open, onClose, ref);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={sq.header.menu}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-brand-cream"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease }}
        >
          <div className="container-site grid h-[var(--header-h)] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-brand-burgundy/15">
            <button
              type="button"
              onClick={onClose}
              data-autofocus
              className="-ml-2 inline-flex h-10 w-10 items-center justify-center justify-self-start"
              aria-label={sq.header.closeMenu}
            >
              <PiXLight className="h-6 w-6" aria-hidden />
            </button>
            <Link href={routes.home} onNavigate={onClose} aria-label={sq.header.homeLink}>
              <LogoHorizontal className="h-[1.6rem] w-auto sm:h-8 lg:h-10 wide:h-[2.75rem]" bowClassName="fill-brand-rose" textClassName="fill-brand-burgundy" title={sq.site.name} />
            </Link>
            <span />
          </div>

          <nav aria-label={sq.header.menu} className="container-site flex-1 py-10">
            <ul className="space-y-1">
              {mobileNav.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease, delay: 0.08 + i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    onNavigate={onClose}
                    aria-current={isActive(pathname, link.href) ? "page" : undefined}
                    className="block py-2 text-[2.5rem] leading-tight lg:text-[2.875rem] aria-[current=page]:italic aria-[current=page]:text-brand-mauve"
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>

            <motion.div
              className="mt-10 space-y-1 border-t border-brand-burgundy/15 pt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45 }}
            >
              <Link href={routes.account} onNavigate={onClose} className="label flex items-center gap-3.5 py-2.5 text-[1.0625rem]">
                <PiUserLight className="h-6 w-6" aria-hidden />
                {sq.header.account}
              </Link>
              <MobileWishlistItem onClose={onClose} />
            </motion.div>
          </nav>

          <div className="container-site shrink-0 space-y-2 border-t border-brand-burgundy/15 py-6 text-[1.25rem] text-brand-mauve">
            <a href={`mailto:${shopConfig.contact.email}`} className="block">
              {shopConfig.contact.email}
            </a>
            <a
              href={shopConfig.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
              aria-label={sq.footer.instagramLabel}
            >
              <PiInstagramLogoLight className="h-5 w-5" aria-hidden />@{shopConfig.contact.instagram}
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Guests: opens the wishlist drawer (their list lives in this browser). Signed in: the account's wishlist page. */
function MobileWishlistItem({ onClose }: { onClose: () => void }) {
  const signedIn = useWishlistStore((s) => s.userId !== null);
  const openDrawer = useWishlistStore((s) => s.openDrawer);
  const content = (
    <>
      <PiHeartLight className="h-6 w-6" aria-hidden />
      {sq.header.wishlist}
    </>
  );
  if (signedIn) {
    return (
      <Link href={routes.wishlist} onNavigate={onClose} className="label flex items-center gap-3.5 py-2.5 text-[1.0625rem]">
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        onClose();
        openDrawer();
      }}
      className="label flex items-center gap-3.5 py-2.5 text-[1.0625rem]"
    >
      {content}
    </button>
  );
}
