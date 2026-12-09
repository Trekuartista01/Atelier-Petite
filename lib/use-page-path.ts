import { usePathname } from "next/navigation";

/**
 * usePathname(), with the homepage always as "/".
 * On Vercel the prerendered homepage is stored as "/index", and on a full page load
 * usePathname() reports that name instead of "/" (client-side navigation reports "/").
 */
export function usePagePath(): string | null {
  const pathname = usePathname();
  return pathname === "/index" ? "/" : pathname;
}
