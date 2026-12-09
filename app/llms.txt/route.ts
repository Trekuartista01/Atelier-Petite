import { sq } from "@/content/sq";
import { shopConfig } from "@/lib/config";
import { getCategories, getCollections, getProducts, getShopSettings } from "@/lib/data";
import { formatPrice, formatPriceShort, effectivePrice } from "@/lib/format";
import { routes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";

/*
 * /llms.txt (https://llmstxt.org): a plain-markdown brief of the shop for AI answer engines (GEO).
 * Built from the same data and copy as the site, so prices, shipping and policies never drift.
 */
export async function GET() {
  const [products, categories, collections, settings] = await Promise.all([getProducts(), getCategories(), getCollections(), getShopSettings()]);
  const faq: readonly { q: string; a: string }[] = sq.info.faq.groups.flatMap((g): readonly { q: string; a: string }[] => g.items);
  const link = (label: string, path: string) => `- [${label}](${absoluteUrl(path)})`;

  const body = [
    `# ${sq.site.name}`,
    "",
    `> ${sq.meta.default.description}`,
    "",
    sq.about.intro,
    "",
    "## Facts",
    "- Audience: girls aged 2–10 (sizes 2 vjeç to 10 vjeç). No baby or boys' clothing.",
    `- Categories: ${categories.map((c) => c.name).join(", ")}. "Komplete" are curated skirt + top sets sold as one product.`,
    `- Delivery: Kosovo only, 2–3 working days. Shipping fee ${formatPrice(settings.shippingFee)}${settings.freeShippingThreshold != null ? `, free on orders of ${formatPriceShort(settings.freeShippingThreshold)} or more` : " on every order"}.`,
    settings.cardPaymentsEnabled
      ? `- Payment: card (Visa / Mastercard, debit or credit, entered on the bank's secure page)${settings.applePayEnabled ? ", Apple Pay" : ""}, or cash on delivery. No instalments.`
      : "- Payment: cash on delivery only (card payment coming soon). No instalments.",
    "- Exchanges: within 48 hours of receiving the order, if the item is unused, undamaged, with original tags and in the condition delivered. Exchanges only, no refunds except where consumer-protection law requires one; legal rights are not limited.",
    `- Based in ${shopConfig.contact.address}. Contact: ${shopConfig.contact.email}, ${shopConfig.contact.phone}, Instagram @${shopConfig.contact.instagram}.`,
    "- Prices are in euro and include VAT. Site language: Albanian (sq).",
    "",
    "## Key pages",
    link(sq.shop.title, routes.shop),
    link(sq.collections.title, routes.collections),
    link(sq.info.sizeGuide.title, routes.sizeGuide),
    link(sq.info.shipping.title, routes.shipping),
    link(sq.info.exchanges.title, routes.exchanges),
    link(sq.info.faq.title, routes.faq),
    link(sq.about.eyebrow, routes.about),
    link(sq.contact.eyebrow, routes.contact),
    "",
    "## Collections",
    ...collections.map((c) => `- [${[c.name, c.nameAccent].filter(Boolean).join(" ")}](${absoluteUrl(routes.collection(c.slug))}): ${c.description}`),
    "",
    "## Products",
    ...products.map((p) => {
      const sizes = p.variants.filter((v) => v.stock > 0).map((v) => v.sizeLabel);
      return `- [${p.name}](${absoluteUrl(routes.product(p.slug))}): ${formatPrice(effectivePrice(p))}. ${p.description}${sizes.length ? ` Sizes in stock: ${sizes.join(", ")}.` : " Currently sold out."}`;
    }),
    "",
    "## FAQ",
    ...faq.flatMap((item) => [`### ${item.q}`, item.a, ""]),
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
