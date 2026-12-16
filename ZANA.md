# Zana: start here

Everything you need to build the admin for Atelier Petite. Read this file first; it links to the rest.

The storefront (`atelierpetite.shop`) and your admin (e.g. `admin.atelierpetite.shop`, its own Vercel
project) share **one Supabase project**. Decisions are as of Dec 7, 2026.

## 0. Where things are in this repo

| What | Where |
|---|---|
| **Database schema** (tables, enums, RLS, `place_order()`, triggers) | `supabase/migrations/`, in date order; `…_init.sql` is the base |
| Starting data (settings row, categories, photo bucket) | `supabase/seed.sql` |
| Supabase project setup, step by step | [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) |
| Every column the storefront reads | `lib/data/source.ts` |
| TypeScript types for products, orders, settings | `types/shop.ts` |
| Order placement on the storefront | `app/pagesa/actions.ts` |
| Order emails (customer + "Porosi e re") | `app/api/webhooks/order-created/route.ts`, `lib/email/` |
| Cache refresh endpoint | `app/api/revalidate/route.ts` |
| Cart price/stock refresh (reads the catalogue) | `app/api/shporta/route.ts` |
| Environment variables | `.env.example` |

The storefront's own `app/admin` and `components/admin` folders are an old prototype, switched off in
production. You can look at them for ideas, but don't build on them.

**Keys and secrets are not in the repo.** You get these separately, privately:
- the Supabase project URL and anon key (for your admin's login and reads/writes);
- `REVALIDATE_SECRET` (section 5);
- the service-role key **only if** your server really needs it (section 1).

## 1. What you build now: the admin only

- Customers order **on the storefront**: `/shporta` → `/pagesa` → `place_order()` → `/pagesa/sukses`.
  Your checkout is not used at launch.
- **Cash on delivery only** at launch (`payment_method = 'para_ne_dore'`, `settings.card_payments_enabled = false`).
- Your admin is the **only** admin. The storefront's old `/admin` is switched off in production.

**Login.** Admin = a normal Supabase Auth user with `profiles.role = 'admin'` **and** a second factor
(TOTP, the session must be `aal2`). Every admin write is checked by RLS with `public.is_admin_mfa()`, so:

- Sign in with Supabase Auth in your admin and make **all writes as that user** (the anon key plus the
  user's session). RLS then does the permission checks.
- **No service-role key in the browser**, ever. If your Express server needs it, keep it server-side
  only, and every route must check that the caller is a signed-in admin with MFA first: the service
  role skips RLS.
- An admin session without MFA (`aal1`) can read products, orders and customers, but every write is
  refused (and notifications stay hidden).

## 2. Tables your admin writes

All amounts are **euro cents** (integer). Sizes are `'2 vjeç'` … `'10 vjeç'`.

| Table | What you manage |
|---|---|
| `products` | name, slug, description, material, care, price, sale_price, images[], category_id, is_published |
| `product_variants` | one row per size: size_label, age_group, **stock**, sku |
| `categories` | Fustane, Funde, Bluza, Komplete (slug is used in shop links: `/modelet?kategoria=fustane`) |
| `collections` + `product_collections` | collections and which products are in them |
| `banners` | homepage `home_hero` and `home_feature` |
| `orders` | **only** `status`, `tracking_number`, and later `payment_status` / `payment_reference` |
| `settings` | shipping_fee, low_stock_threshold (card switches: see section 6) |
| `reviews` | approve / reject (status, reply). Not shown on the storefront at launch. |

Read-only for you: `order_items`, `order_status_events` (history, written by a trigger),
`addresses`, `profiles` (customers). `admin_notifications` (new order, low stock, new review) can be
read and marked read, with MFA.

**Don't change without telling us first:** table or column names, enum values (`order_status`,
`payment_method`, `payment_status`, size labels), `place_order()`, the triggers, the RLS policies.
The storefront reads these by name (`lib/data/source.ts`), and a rename breaks the shop.

**Never write** `orders.subtotal / shipping_fee / total`, or insert orders yourself: orders only come
from `place_order()`, which re-reads prices and stock.

## 3. Orders and stock

- Status flow: `e_re` → `ne_pergatitje` → `e_derguar` (set `tracking_number`, Express waybill) →
  `e_dorezuar`. Customers see each step in Llogaria → Porositë.
- **Cancelling: set `status = 'e_anuluar'`.** A trigger puts the reserved stock back. **Don't adjust
  stock by hand** for a cancelled order, or it is counted twice.
- Stock is reserved when the order is placed (`place_order()` subtracts it). Edit stock in
  `product_variants` only for real stock changes (new delivery, damaged item).
- Cash on delivery: when the courier has collected the money, set `payment_status = 'e_paguar'`
  (`paid_at` is filled in automatically).

**Guest orders (no account).** Customers can order without an account. Those orders have
`orders.user_id = null`, so there is no `profiles` row to join (use a left join, or they disappear from
your list). Always show the customer from the order itself: `shipping_*`, `contact_email`,
`contact_phone`. Status, stock and cancelling work as for any other order. Guests can't see the status on
the site.

In the database, `place_order()` (signed in) keeps its signature and `place_guest_order()` (guests, called
only by the storefront's server) is new. Both use the internal `create_order()`. Orders only ever come
from these two.

## 4. Images

Upload to the public Storage bucket **`product-images`** (e.g. `products/fustan-tweed-1.jpg`) and store
that **path** in `products.images` (first = main photo, second = hover photo), `collections.cover_image`
or `banners.image`. Full URLs also work. Only an admin with MFA can upload or delete.

## 5. After every save: refresh the storefront

The storefront caches the catalogue for a few minutes (collections and banners up to an hour). For an
instant update, after each save call:

```
POST https://atelierpetite.shop/api/revalidate
x-webhook-secret: <REVALIDATE_SECRET>
```

(Or rely on the Supabase Database Webhook "catalogue-changed" from `SUPABASE_SETUP.md`, which does the same.)

**Order emails are sent by the storefront**, not by your admin: `/api/webhooks/order-created` emails
the customer's confirmation and the "Porosi e re" notice, and `/api/webhooks/order-status` emails the
customer when you change the status. Don't send your own, or customers get two.

| You set `status` to | The customer gets |
|---|---|
| `ne_pergatitje` | nothing |
| `e_derguar` | "Porosia është nisur", with the tracking number and the amount to pay |
| `e_dorezuar` | "Porosia u dorëzua", with the 24-hour exchange reminder |
| `e_anuluar` | "Porosia u anulua" |

- Save `tracking_number` **before or together with** `e_derguar`; added later, it isn't in the email.
- Each email goes out once per order, as soon as the status is saved. It can't be taken back.

## 6. Card payment later (about 2 weeks): your checkout

The code is already in the storefront and switched off. To switch it on:

1. Set `ZANA_SHOP_ORDER_URL` in the storefront's Vercel project, e.g.
   `https://admin.atelierpetite.shop/pagesa/{order_id}` (or a URL without placeholders: then
   `?order_id=<uuid>&order_number=AP-10301` is appended).
2. `update public.settings set card_payments_enabled = true;` (plus `apple_pay_enabled` if wanted).

Then a **card** order is created on the storefront as before and the customer is sent to your URL.
Cash-on-delivery orders still end on the storefront's success page. Guests can only pay cash on delivery,
so every card order has a `user_id`.

Your checkout must:
- **load the order by `order_id` from the database** and check it belongs to the signed-in customer;
- **never trust the URL** for amounts, items or status: charge `orders.total`;
- after the bank confirms, set `payment_status = 'e_paguar'` and `payment_reference` (bank transaction
  id) **on your server**; on failure set `payment_status = 'deshtoi'` and send the customer to
  `https://atelierpetite.shop/pagesa/deshtoi`, on success to `https://atelierpetite.shop/pagesa/sukses`
  (no parameters needed: the storefront remembers the order in that browser tab).

## 7. Before launch, check in your admin (signed in as the client, with MFA)

- [ ] Create, edit and unpublish a product; upload photos; set price and sale price.
- [ ] Set stock per size; a size at 0 shows as sold out on the storefront.
- [ ] Create a collection and add products; it appears under Koleksionet.
- [ ] Edit both homepage banners, image included.
- [ ] See an order placed on the storefront, with items, address and contact.
- [ ] Change its status and tracking number; the customer sees it in Llogaria → Porositë.
- [ ] Cancel an order; the stock comes back by itself.
- [ ] Change the shipping fee; the storefront shows the new fee after the refresh.
