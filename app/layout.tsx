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
import { MotionProvider } from "@/components/providers/MotionProvider";
import { AuthDevToggle } from "@/components/dev/AuthDevToggle";
import { SupabaseAuthSync } from "@/components/auth/SupabaseAuthSync";
import { JsonLd } from "@/components/seo/JsonLd";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { ShopChrome } from "@/components/layout/ShopChrome";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { siteUrl } from "@/lib/site";
import { getDemoAccount } from "@/lib/data";
import { showDevTools } from "@/lib/dev";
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
    images: [{ url: "/images/hero-banner.jpg", width: 1440, height: 672, alt: sq.site.tagline }],
  },
};

export const viewport: Viewport = {
  // Mirrors --color-brand-cream (metadata can't read CSS variables).
  themeColor: "#fff5ee",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const demo = showDevTools ? await getDemoAccount() : null;
  return (
    <html lang="sq" className={`${baskerville.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-brand-cream text-brand-burgundy">
        <MotionProvider>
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
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <Suspense>
            <ShopChrome>
              <Footer />
              <CartDrawer />
              <ScrollToTop />
              <CookieBanner />
            </ShopChrome>
          </Suspense>
          <SupabaseAuthSync />
          <Suspense>
            <MetaPixel />
          </Suspense>
          <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
          {demo && <AuthDevToggle demo={demo} />}
        </MotionProvider>
      </body>
    </html>
  );
}
