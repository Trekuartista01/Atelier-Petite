import type { MetadataRoute } from "next";
import { getCategories, getCollections, getProducts } from "@/lib/data";
import { routes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";
import { isPlaceholderImage } from "@/lib/product";

/** Public, indexable pages only (account, checkout and search are excluded; see robots.ts). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections, categories] = await Promise.all([getProducts(), getCollections(), getCategories()]);

  const staticPages: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
    { path: routes.home, priority: 1, changeFrequency: "daily" },
    { path: routes.shop, priority: 0.9, changeFrequency: "daily" },
    { path: routes.collections, priority: 0.8, changeFrequency: "weekly" },
    { path: routes.about, priority: 0.6, changeFrequency: "monthly" },
    { path: routes.contact, priority: 0.5, changeFrequency: "yearly" },
    { path: routes.sizeGuide, priority: 0.6, changeFrequency: "monthly" },
    { path: routes.shipping, priority: 0.5, changeFrequency: "monthly" },
    { path: routes.exchanges, priority: 0.5, changeFrequency: "monthly" },
    { path: routes.faq, priority: 0.6, changeFrequency: "monthly" },
    { path: routes.privacy, priority: 0.2, changeFrequency: "yearly" },
    { path: routes.terms, priority: 0.2, changeFrequency: "yearly" },
    { path: routes.cookies, priority: 0.2, changeFrequency: "yearly" },
  ];

  return [
    ...staticPages.map((p) => ({ url: absoluteUrl(p.path), priority: p.priority, changeFrequency: p.changeFrequency })),
    ...categories.map((c) => ({ url: absoluteUrl(routes.shopCategory(c.slug)), priority: 0.8, changeFrequency: "daily" as const })),
    ...collections.map((c) => ({
      url: absoluteUrl(routes.collection(c.slug)),
      priority: 0.7,
      changeFrequency: "weekly" as const,
      images: [absoluteUrl(c.coverImage)],
    })),
    ...products.map((p) => ({
      url: absoluteUrl(routes.product(p.slug)),
      lastModified: p.createdAt,
      priority: 0.7,
      changeFrequency: "weekly" as const,
      images: p.images.filter((i) => !isPlaceholderImage(i)).map(absoluteUrl),
    })),
  ];
}
