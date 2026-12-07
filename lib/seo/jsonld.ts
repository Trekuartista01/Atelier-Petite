import { sq } from "@/content/sq";
import { shopConfig } from "@/lib/config";
import { effectivePrice } from "@/lib/format";
import { isPlaceholderImage, isSoldOut } from "@/lib/product";
import { routes } from "@/lib/routes";
import { absoluteUrl, siteUrl } from "@/lib/site";
import type { Product, ShopSettings } from "@/types/shop";

/*
 * schema.org structured data. Serves classic SEO (rich results: price, stock, shipping, returns,
 * breadcrumbs, FAQ) and GEO: AI answer engines read these facts verbatim.
 */

const ORG_ID = `${siteUrl}/#organization`;
const euros = (cents: number) => (cents / 100).toFixed(2);

export function organizationJsonLd(shopSettings: ShopSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "@id": ORG_ID,
    name: sq.site.name,
    slogan: sq.site.tagline,
    description: sq.meta.default.description,
    url: siteUrl,
    logo: absoluteUrl("/logo/logo-main-color.svg"),
    image: absoluteUrl("/images/hero-banner.jpg"),
    email: shopConfig.contact.email,
    telephone: shopConfig.contact.phone,
    address: { "@type": "PostalAddress", addressLocality: "Prishtinë", addressCountry: "XK" },
    areaServed: shopSettings.countries.map((c) => ({ "@type": "Country", name: c === "XK" ? "Kosovë" : c })),
    currenciesAccepted: shopSettings.currency,
    paymentAccepted: [
      ...(shopSettings.cardPaymentsEnabled ? ["Visa", "Mastercard", ...(shopSettings.applePayEnabled ? ["Apple Pay"] : [])] : []),
      "Para në dorë",
    ].join(", "),
    sameAs: [shopConfig.contact.instagramUrl],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: sq.site.name,
    url: siteUrl,
    inLanguage: "sq",
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl(routes.search)}?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Flat Express fee to Kosovo; 48h exchange-only policy (refunds only where the law requires). */
function offerPolicies(shopSettings: ShopSettings) {
  return {
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: euros(shopSettings.shippingFee), currency: shopSettings.currency },
      shippingDestination: shopSettings.countries.map((c) => ({ "@type": "DefinedRegion", addressCountry: c })),
      // TODO(client): confirm handling/transit days with Express.
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
      },
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: shopSettings.countries,
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 2,
      refundType: "https://schema.org/ExchangeRefund",
      returnMethod: "https://schema.org/ReturnByMail",
      url: absoluteUrl(routes.exchanges),
    },
  };
}

export function productJsonLd(product: Product, shopSettings: ShopSettings, rating?: { average: number; count: number }) {
  const sizes = product.variants.map((v) => v.sizeLabel);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    url: absoluteUrl(routes.product(product.slug)),
    image: product.images.filter((i) => !isPlaceholderImage(i)).map(absoluteUrl),
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: sq.site.name },
    category: product.category,
    ...(product.material ? { material: product.material } : {}),
    size: sizes,
    audience: { "@type": "PeopleAudience", suggestedGender: "female", suggestedMinAge: 2, suggestedMaxAge: 10 },
    ...(rating && rating.count > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average.toFixed(1), reviewCount: rating.count, bestRating: 5 } }
      : {}),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(routes.product(product.slug)),
      priceCurrency: shopSettings.currency,
      price: euros(effectivePrice(product)),
      itemCondition: "https://schema.org/NewCondition",
      availability: isSoldOut(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      seller: { "@id": ORG_ID },
      ...offerPolicies(shopSettings),
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}

export function faqJsonLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  };
}
