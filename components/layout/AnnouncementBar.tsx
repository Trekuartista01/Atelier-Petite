import { sq } from "@/content/sq";
import { getShopSettings } from "@/lib/data/settings";

export async function AnnouncementBar() {
  const shopSettings = await getShopSettings();
  return (
    <div className="bg-brand-burgundy text-brand-cream">
      <p className="container-site flex h-9 items-center justify-center text-center text-[0.625rem] tracking-[0.2em] uppercase sm:h-10 sm:text-[0.6875rem]">
        {sq.announcement.delivery}
        {/* The second half only fits on one line from tablet width up. */}
        <span className="hidden sm:inline">
          <span aria-hidden className="mx-3">·</span>
          {shopSettings.cardPaymentsEnabled ? sq.announcement.payment : sq.announcement.paymentCod}
        </span>
      </p>
    </div>
  );
}
