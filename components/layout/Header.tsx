"use client";

import { Suspense } from "react";
import { usePagePath } from "@/lib/use-page-path";
import { HeaderBar } from "./HeaderBar";

function HeaderWithPathname() {
  const pathname = usePagePath();
  return <HeaderBar pathname={pathname} />;
}

/**
 * With Cache Components, usePathname() suspends on routes whose params aren't
 * known at build time; the fallback renders the same header without active states.
 */
export function Header() {
  return (
    <Suspense fallback={<HeaderBar pathname={null} />}>
      <HeaderWithPathname />
    </Suspense>
  );
}
