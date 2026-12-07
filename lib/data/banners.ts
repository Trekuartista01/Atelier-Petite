import { cacheLife, cacheTag } from "next/cache";
import { CATALOGUE_TAG, fetchBanners } from "./source";
import type { Banner, BannerPlacement } from "@/types/shop";

/** Active homepage banners, edited in Zana's admin (table public.banners). */
export async function getBanners(placement?: BannerPlacement): Promise<Banner[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  return (await fetchBanners())
    .filter((b) => b.isActive && (!placement || b.placement === placement))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
