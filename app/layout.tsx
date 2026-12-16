import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { baskerville } from "./fonts";
import { sq } from "@/content/sq";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartSync } from "@/components/cart/CartSync";
import { WishlistDrawer } from "@/components/wishlist/WishlistDrawer";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { SupabaseAuthSync } from "@/components/auth/SupabaseAuthSync";
import { JsonLd } from "@/components/seo/JsonLd";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { ShopChrome } from "@/components/layout/ShopChrome";
import { ScrollToTopOnNavigation } from "@/components/layout/ScrollToTopOnNavigation";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { ShopSettingsProvider } from "@/components/providers/ShopSettingsProvider";
import { getShopSettings } from "@/lib/data/settings";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  // Domain comes from NEXT_PUBLIC_SITE_URL (lib/site.ts).
  metadataBase: new URL(siteUrl),
  title: {
    default: sq.meta.default.title,
    template: `%s · ${sq.site.name}`,
  },
  description: sq.meta.default.description,
  applicationName: sq.site.name,
  openGraph: {
    type: "website",
    locale: sq.site.locale,
    siteName: sq.site.name,
    title: sq.meta.default.title,
    description: sq.meta.default.description,
    // Logo centred in the middle 630px, so apps that crop the preview to a square still show all of it.
    images: [{ url: "/images/share-logo.png", width: 1200, height: 630, alt: sq.site.name }],
  },
};

export const viewport: Viewport = {
  // Mirrors --color-brand-cream (metadata can't read CSS variables).
  themeColor: "#fff5ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={`${baskerville.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-brand-cream text-brand-burgundy">
        <MotionProvider>
          <ScrollToTopOnNavigation />
          <SmoothScroll />
          <ShopSettingsProvider>
            <a
              href="#main"
              className="label sr-only z-50 bg-brand-burgundy px-4 py-3 text-brand-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
              {sq.header.skipToContent}
            </a>
            {/* Suspense: ShopChrome reads the pathname, which dynamic routes only know at request time. */}
            <Suspense>
              <ShopChrome>
                <AnnouncementBar />
                <Header />
              </ShopChrome>
            </Suspense>
            <main id="main" className="flex-1">
              {children}
            </main>
            <Suspense>
              <ShopChrome>
                <Footer />
                <CartDrawer />
                <CartSync />
                <WishlistDrawer />
                <ScrollToTop />
                <CookieBanner />
              </ShopChrome>
            </Suspense>
            <SupabaseAuthSync />
            <Suspense>
              <MetaPixel />
            </Suspense>
            <SiteJsonLd />
          </ShopSettingsProvider>
        </MotionProvider>
      </body>
    </html>
  );
}

/** Store + website structured data; the store part lists the payment methods and countries from settings. */
async function SiteJsonLd() {
  const settings = await getShopSettings();
  return <JsonLd data={[organizationJsonLd(settings), websiteJsonLd()]} />;
}
