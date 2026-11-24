# Atelier Petite — Milestone 1 (Frontend) — Claude Code kickoff

You're building the frontend of **Atelier Petite**, an online shop for girls' and baby clothing (ages 0 to ~12). It's built by Trekuartista, a creative agency in Prishtina. The shop sells in Kosovo only, and the website is the only place to buy.

**Scope of this session: Milestone 1 only, which means frontend.** No Supabase, no API routes, no payment, no real auth. Everything runs on typed mock data, built so the backend can be added later with almost no UI changes.

Before writing code, read this whole file and the attached assets. Then give me a short plan of the folder structure and the build order, and wait for my OK.

---

## 1. Brand & feel

- **Tone: quiet luxury.** Lots of whitespace, restrained color, large calm imagery, small refined type details, slow subtle motion. Think premium childrenswear, not a toy store. No bright gradients, bouncy animations or rounded "kiddy" UI.
- **Font: Baskerville, self-hosted.** The files are in `public/fonts/` (attached). Load them with `next/font/local`. Don't substitute a Google font.
- **Colors:** use the brand hex codes I attach. Define them once as Tailwind v4 `@theme` tokens in `globals.css` (e.g. `--color-brand-*`). Never hard-code hex values in components. If a color you need isn't in the palette, ask me instead of inventing one.
- **Homepage design: already done and attached.** Build the homepage to match it closely. For the other pages, extend the same visual language.
- **Product cards reference:** Ralph Lauren kids. Clean image-first card, second image on hover (desktop), name, price, a subtle wishlist heart, no clutter.

## 2. Language

- The site is **Albanian first**. Some English and French phrases appear as design accents (e.g. *"Petite collection"*, *"Fait avec amour"*). Keep those exactly as the design has them.
- Put all UI copy in one file, `content/sq.ts`, typed and grouped by page/component. Components import from it. No strings scattered in JSX. This keeps adding English later easy, but **don't set up i18n routing now**.
- Where the real text isn't known yet (shipping fee, returns policy, business details, legal text), write sensible Albanian placeholder copy and mark it `// TODO(client):`. **These unknowns must not block the build.**

## 3. Stack & conventions (Trekuartista house rules)

- Next.js App Router + **TypeScript only** + Tailwind CSS v4 (`@tailwindcss/postcss`) + ESLint (eslint-config-next)
- Scaffold: `npx create-next-app@latest --typescript --tailwind --eslint --app`
- Animation: **Framer Motion + react-intersection-observer** for scroll reveals. Keep it subtle: fades and small translates, ~0.6–0.8s, ease-out. No GSAP.
- Icons: **react-icons** only
- Images: `next/image` everywhere, with fixed aspect ratios (product images 3:4)
- Extra libraries allowed for this milestone: `zustand` (cart + wishlist state with `persist` to localStorage), `react-hook-form` + `zod` (form validation; the same zod schemas get reused server-side later). Ask before adding anything else.
- Layout conventions:
  - Every page is wrapped in a shared **Header** and **Footer**, with no per-page chrome
  - The hero section component is always called **Banner**
  - The homepage is stacked full-width sections, composed in `components/pages/HomePage.tsx`. `app/page.tsx` only renders it. Same pattern for every page: route files stay thin, page compositions live in `components/pages/`
  - Catalog detail page component: **SinglePageOfProduct**
  - Homepage gets an **AboutUsOnHomePage** teaser section, separate from the full Rreth Nesh page
  - Contact page = **ContactForm + Map** (embedded map)
  - Floating **ScrollToTop** button on every page
  - Every route gets a real `metadata` title + description (Albanian). Never leave the create-next-app defaults.
- Mobile-first: most customers will buy on their phone. Every page must work at 375px before you move on.
- Accessibility basics: semantic HTML, alt text, visible focus states, labeled form fields, sufficient contrast.

## 4. Mock data layer (important for the later integration)

Another developer built the cart/checkout/payment logic; I'll integrate it in Milestone 2. The backend will be **Supabase**. So:

- Put types in `types/shop.ts`, shaped like the future database:
  - `Product { id, slug, name, description, price, salePrice?, category, collections: string[], audience: 'vajza' | 'bebe', images: string[], variants: Variant[], isPublished, createdAt }`
  - `Variant { id, sizeLabel, ageGroup, stock, sku }`. Size labels like `0–3 muaj`, `3–6 muaj`, `6–12 muaj`, `12–18 muaj`, `18–24 muaj`, `2 vjeç`, `3 vjeç`, `4 vjeç`, `6 vjeç`, `8 vjeç`, `10 vjeç`, `12 vjeç`
  - `Collection`, `Category`, `Banner`, `CartItem`, `Address`, `Order`, `OrderItem`, `OrderStatus` (`ne_pritje_te_pageses | e_paguar | ne_pergatitje | e_derguar | e_dorezuar | e_anuluar | e_rimbursuar`)
- Mock data in `lib/mock/` (~16 products across Vajza and Bebe, 3 collections, a few categories, 2 banners, 2 mock orders).
- **Components never import mock data directly.** They call async functions in `lib/data/` (`getProducts(filters)`, `getProductBySlug`, `getCollections`, `getCollectionBySlug`, `getBanners`, `getOrders`…), which return mock data for now. In Milestone 2 only these functions change.
- Product photos are still being shot. Use the few real photos I attach plus neutral placeholders in `public/placeholder/`, in the 3:4 ratio.
- Prices in EUR, formatted Albanian-style (`24,90 €`) through one `formatPrice()` helper.

## 5. Routes to build

All routes are Albanian slugs.

**Shop**
- `/` — Ballina (from the attached design)
- `/koleksionet` — all collections · `/koleksionet/[slug]` — one collection with its product grid
- `/vajza` — main shop grid. **Baby lives inside Vajza** as a filter/sub-category (`/vajza?kategoria=bebe`, plus a visible "Bebe" tab/chip at the top). Filters: kategoria, mosha/madhësia, koleksioni, çmimi. Sort: më të rejat, çmimi ↑, çmimi ↓. Filters sync to URL search params. On mobile, filters open in a bottom sheet/drawer.
- `/produkt/[slug]` — **SinglePageOfProduct**: image gallery (swipe on mobile, thumbnails on desktop), name, price / sale price, size selector with stock states ("Në stok", "Vetëm 2 të mbetura", "Jashtë stokut", where sold-out sizes are visible but disabled), link that opens the size guide in a drawer, quantity, "Shto në shportë" (disabled until a size is picked), wishlist heart, description/care/delivery accordions, related products.
- `/kerko` — search results (client-side filtering on mock data is fine)
- `/rreth-nesh` — About
- `/kontakt` — ContactForm (react-hook-form + zod, UI only, success state) + Map

**Buying**
- Cart **drawer**, which opens from the header and after "Shto në shportë" · `/shporta`, the full cart page. Edit quantity, remove, subtotal, shipping placeholder, "Vazhdo te pagesa".
- `/pagesa` — checkout. **An account is required to pay.** Browsing and the cart are open to everyone, but on `/pagesa`, a logged-out user first sees a clean "Hyr ose regjistrohu për të vazhduar" step (login + register tabs + "Vazhdo me Google" button, UI only), which returns them to checkout. Logged-in checkout steps: Kontakti → Adresa e dërgesës (pick a saved address or add new; Kosovo cities dropdown) → Dërgesa → Përmbledhja → "Paguaj" button (for now it goes to the success page). Order summary sticky on desktop, collapsible on mobile.
- `/pagesa/sukses` — "Faleminderit" order confirmation · `/pagesa/deshtoi` — payment failed, with a retry button

**Account** (UI only; use a mock `useAuth()` hook with a dev toggle for logged in/out)
- `/hyr`, `/regjistrohu`, `/harrova-fjalekalimin`, `/rivendos-fjalekalimin`
- `/llogaria` — profile (edit details, "Fshi llogarinë" with confirm)
- `/llogaria/porosite` + `/llogaria/porosite/[id]` — order history + order detail with a status timeline
- `/llogaria/adresat` — saved addresses (add/edit/delete, set default)
- `/llogaria/lista-e-deshirave` — wishlist (works from zustand state)

**Help & legal** (one shared clean text-page layout)
- `/udhezuesi-i-madhesive` — size guide (table by age: height, weight, chest)
- `/dergesa`, `/kthimet-dhe-nderrimet`, `/pyetje-te-shpeshta` (accordion)
- `/politika-e-privatesise`, `/kushtet-e-perdorimit`, `/politika-e-cookies`
- `not-found.tsx` — on-brand 404

**Global**
- **Header:** logo, nav (Ballina, Koleksionet, Vajza, Rreth Nesh), search, wishlist, account, cart with item count. Transparent over the homepage Banner, solid on scroll. Full-screen menu on mobile.
- **Footer:** nav, help/legal links, contact, socials, newsletter field (UI only)
- **Cookie consent banner:** "Prano të gjitha" / "Vetëm të domosdoshmet" / "Cilësimet". Store the choice in localStorage and expose a `useCookieConsent()` hook so analytics/Meta Pixel can be gated on it later.
- **ScrollToTop** button

## 6. Build order — stop after each step so I can review

1. Scaffold, fonts, color tokens, `content/sq.ts` skeleton, types + mock data + `lib/data/`
2. Header (incl. mobile menu), Footer, ScrollToTop, cookie banner
3. Homepage from the design
4. Product card + `/vajza` grid with filters/sort + `/koleksionet` pages
5. SinglePageOfProduct + size guide drawer
6. Cart store, cart drawer, `/shporta`, wishlist
7. Auth pages + account pages (mock auth)
8. Checkout flow + success/failed pages
9. Rreth Nesh, Kontakt, help & legal pages, 404, `/kerko`
10. Motion pass (scroll reveals), responsive pass at 375/768/1280/1440, metadata on every route, `npm run lint` + `npm run build` clean

## 7. Don'ts

- No Supabase, API routes, payment code or real auth in this milestone
- No hard-coded hex colors, no Google font substitutes, no second styling system, no second icon library
- No i18n routing yet
- Don't let missing client info block anything: placeholder + `// TODO(client):`
- Don't commit `.env*`, `node_modules`, `.next`

## Done when

All routes above render with mock data on mobile and desktop. Cart, wishlist and filters actually work client-side. Checkout walks through every step, including the logged-out gate. `npm run build` passes with no ESLint errors. Then list every `TODO(client)` in one place so I can collect the answers from the client.
