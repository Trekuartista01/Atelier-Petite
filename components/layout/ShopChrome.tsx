"use client";

import { usePathname } from "next/navigation";

/** Storefront chrome (announcement, header, footer, cart drawer, cookie banner…) is hidden in the admin CMS. */
export function ShopChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
