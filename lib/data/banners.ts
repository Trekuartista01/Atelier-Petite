import { cacheLife } from "next/cache";
import { mockBanners } from "@/lib/mock/banners";
import type { Banner, BannerPlacement } from "@/types/shop";

export async function getBanners(placement?: BannerPlacement): Promise<Banner[]> {
  "use cache";
  cacheLife("hours");
  return mockBanners
    .filter((b) => b.isActive && (!placement || b.placement === placement))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
