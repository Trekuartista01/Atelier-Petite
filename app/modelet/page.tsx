import type { Metadata } from "next";
import { sq } from "@/content/sq";
import { ShopPage } from "@/components/pages/ShopPage";

export const metadata: Metadata = {
  title: sq.meta.shop.title,
  description: sq.meta.shop.description,
};

export default function Page({ searchParams }: PageProps<"/modelet">) {
  return <ShopPage searchParams={searchParams} />;
}
