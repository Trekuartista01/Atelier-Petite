import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { getProducts } from "@/lib/data";
import { AccountSection } from "@/components/account/AccountShell";
import { WishlistPage } from "@/components/pages/WishlistPage";

export const metadata: Metadata = {
  title: sq.meta.wishlist.title,
  description: sq.meta.wishlist.description,
  robots: { index: false },
};

/** Behind the account session check (see app/llogaria/layout.tsx): exempt from instant-navigation validation. */
export const instant = false;

export default async function Page() {
  const catalog = await getProducts();
  return (
    <AccountSection title={sq.wishlist.title}>
      <WishlistPage catalog={catalog} />
    </AccountSection>
  );
}
