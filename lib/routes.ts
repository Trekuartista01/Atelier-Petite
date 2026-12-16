/** All internal URLs in one place (Albanian slugs). */
export const routes = {
  home: "/",
  collections: "/koleksionet",
  collection: (slug: string) => `/koleksionet/${slug}`,
  shop: "/modelet",
  shopCategory: (slug: string) => `/modelet?kategoria=${slug}`,
  product: (slug: string) => `/produkt/${slug}`,
  search: "/kerko",
  about: "/rreth-nesh",
  contact: "/kontakt",
  cart: "/shporta",
  checkout: "/pagesa",
  /** Failed-payment fallback: checkout with cash on delivery preselected. */
  checkoutCashOnDelivery: "/pagesa?menyra=para-ne-dore",
  /** Checkout without an account. Keeps the other parameters of the checkout URL the shopper came from. */
  guestCheckout: (checkout = "/pagesa") => {
    const params = new URLSearchParams(checkout.split("#")[0].split("?")[1]);
    params.set("mysafir", "1");
    return `/pagesa?${params}`;
  },
  checkoutSuccess: "/pagesa/sukses",
  checkoutFailed: "/pagesa/deshtoi",
  login: "/hyr",
  register: "/regjistrohu",
  forgotPassword: "/harrova-fjalekalimin",
  resetPassword: "/rivendos-fjalekalimin",
  account: "/llogaria",
  orders: "/llogaria/porosite",
  order: (id: string) => `/llogaria/porosite/${id}`,
  addresses: "/llogaria/adresat",
  wishlist: "/llogaria/lista-e-deshirave",
  sizeGuide: "/udhezuesi-i-madhesive",
  shipping: "/dergesa",
  exchanges: "/nderrimet",
  faq: "/pyetje-te-shpeshta",
  privacy: "/politika-e-privatesise",
  terms: "/kushtet-e-perdorimit",
  cookies: "/politika-e-cookies",
  admin: {
    dashboard: "/admin",
    /** Admin two-factor (TOTP) enrolment / verification. Outside the (panel) route group. */
    mfa: "/admin/mfa",
    orders: "/admin/porosite",
    order: (id: string) => `/admin/porosite/${id}`,
    shipping: "/admin/dergesat",
    products: "/admin/produktet",
    newProduct: "/admin/produktet/i-ri",
    product: (id: string) => `/admin/produktet/${id}`,
    stock: "/admin/stoku",
    reviews: "/admin/vleresimet",
    settings: "/admin/cilesimet",
  },
} as const;
