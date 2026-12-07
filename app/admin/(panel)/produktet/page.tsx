import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { getCategories } from "@/lib/data";
import { ProductsPage } from "@/components/admin/pages/ProductsPage";

export const metadata: Metadata = { title: sq.admin.products.title };

export default async function Page() {
  const categories = await getCategories();
  return <ProductsPage categories={categories.map(({ slug, name }) => ({ slug, name }))} />;
}
