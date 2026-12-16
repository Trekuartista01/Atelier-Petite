import { sq } from "@/content/sq";
import { getShopSettings } from "@/lib/data/settings";
import { formatPriceShort } from "@/lib/format";

export async function AnnouncementBar() {
  const shopSettings = await getShopSettings();
  return (
    <div className="bg-brand-burgundy text-brand-cream">
      <p className="container-site flex h-9 items-center justify-center text-center text-[0.75rem] tracking-[0.2em] uppercase sm:h-10 sm:text-[0.8125rem]">
        {shopSettings.freeShippingThreshold != null && shopSettings.shippingFee > 0
          ? sq.announcement.freeShipping(formatPriceShort(shopSettings.freeShippingThreshold))
          : sq.announcement.delivery}
      </p>
    </div>
  );
}
