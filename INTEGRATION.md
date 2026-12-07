# Atelier Petite × Zana's shop: integration notes

Both sites use the **same Supabase project**. This site (the storefront) reads the catalogue and writes
orders; Zana's shop and admin manage products, stock, banners and orders and take payment.

## 1. What the storefront reads (catalogue)

All column names live in one file: `lib/data/source.ts`. If Zana's tables differ, or she exposes an
API instead, only that file changes.

| Table | Columns read | Used on |
|---|---|---|
| `products` | id, slug, name, description, material, care, price, sale_price (euro **cents**), images[], is_published, created_at | product page, Vajza, search, Koleksionet |
| `product_variants` | id, product_id, size_label (`'2 vjeç'`…`'10 vjeç'`), age_group, stock, sku | sizes + stock on product page |
| `categories` | id, slug, name, sort_order (product.category_id) | Vajza filters |
| `collections` + `product_collections` | slug, name, name_accent, eyebrow, description, season, cover_image, gallery, is_featured, sort_order | Koleksionet |
| `banners` | placement (`home_hero` / `home_feature`), title, title_accent, eyebrow, body, cta_label, cta_href, image, image_alt, is_active, sort_order | homepage |
| `reviews` | approved only | product page |

Images: a Storage path in the public `product-images` bucket (e.g. `products/fustan-1.jpg`), a full URL,
or a site path (`/images/…`). Only published products and active banners are shown (RLS enforces it too).

**Freshness.** Products and stock are cached for a few minutes, collections and banners for up to an hour.
For instant updates, call after every save in her admin (or add Supabase Database Webhooks on those tables):

```
POST https://<storefront-domain>/api/revalidate
x-webhook-secret: <REVALIDATE_SECRET>
```

## 2. Buy / order handoff

1. The customer (signed in) checks out on the storefront: contact, saved address, payment method.
2. The server calls `place_order()` (in `supabase/migrations/…_init.sql`) as that user. It re-reads prices,
   shipping fee and stock from the database, reserves stock, and inserts into **`orders` + `order_items`**
   with `user_id`, `contact_email`, `contact_phone`, the address snapshot, totals and
   `payment_method` (`kartele` / `apple_pay` / `para_ne_dore`), `status = 'e_re'`, `payment_status = 'ne_pritje'`.
3. The customer is redirected to `ZANA_SHOP_ORDER_URL`:
   - with placeholders: `https://zana.example/porosia/{order_id}` → `…/porosia/<uuid>`
   - without: `https://zana.example/checkout` → `…/checkout?order_id=<uuid>&order_number=AP-10301`

**Zana's side must** load the order by `order_id` from the database (service role or her own auth), and never
take amounts or items from the URL. She marks it paid (`payment_status = 'e_paguar'`, `payment_reference`)
and moves `status` through `ne_pergatitje → e_derguar → e_dorezuar` (or `e_anuluar`, which returns stock
automatically). Customers see these statuses in their account (Llogaria → Porositë).

Open questions for Zana:
- Exact `ZANA_SHOP_ORDER_URL` format, and whether she wants an extra signed parameter.
- Who sends the order-confirmation email: the storefront's `/api/webhooks/order-created` or her shop
  (not both, or customers get two).
- Does her shop also need to handle cash on delivery, or should those orders stay on the storefront's
  success page? (Today every order is redirected.)

## 3. Before deleting the storefront's /admin

Check in **Zana's admin**, signed in as the client:

- [ ] Create, edit, unpublish a product; upload photos; set price and sale price.
- [ ] Edit stock per size (2–10 vjeç); a product at 0 shows "out of stock" on the storefront.
- [ ] Create a collection and add products to it; it appears under Koleksionet.
- [ ] Edit both homepage banners (hero + feature), image included.
- [ ] See a new order placed on the storefront, with items, address and contact.
- [ ] Change an order's status and tracking number; the customer sees it in Llogaria → Porositë.
- [ ] Approve / reject reviews (or decide reviews are dropped).
- [ ] Change the shipping fee in `settings` (the storefront currently also shows a fixed 3,00 € in
      `lib/mock/settings.ts`; keep them equal or ask me to read it from the database).

When all are ticked, the storefront's `app/admin`, `components/admin`, `store/admin.ts`, `lib/data/admin-seed.ts`
and the admin MFA page can be deleted.

## 4. Supabase setup for accounts (by hand, dashboard)

- **Migrations**: run every file in `supabase/migrations` in order (SQL editor or `supabase db push`).
- **Auth → Email Templates**: paste the files from `supabase/templates/` (subjects below).
  Requires **Auth → URL Configuration → Site URL** = the production storefront domain.

  | Template | File | Subject |
  |---|---|---|
  | Confirm signup | `confirmation.html` | Konfirmoni emailin tuaj · Atelier Petite |
  | Reset password | `recovery.html` | Rivendosni fjalëkalimin · Atelier Petite |
  | Change email address | `email_change.html` | Konfirmoni emailin e ri · Atelier Petite |
  | Magic link | `magic_link.html` | Lidhja juaj për hyrje · Atelier Petite |
  | Reauthentication | `reauthentication.html` | Kodi i verifikimit · Atelier Petite |
  | Invite user | `invite.html` | Ftesë për Atelier Petite |

- **Auth → Rate Limits** (sign-in, sign-up, reset e-mails are limited here, since the browser calls Auth
  directly): e-mails sent ≤ 30/h (needs custom SMTP), token verifications ≤ 30 per 5 min per IP,
  sign-ups/sign-ins ≤ 30 per 5 min per IP. Plus CAPTCHA (Turnstile) on.
- The storefront's own endpoints (place order, password change, profile/address writes, account deletion)
  are limited in the database (`public.rate_limit_hit`, `lib/server/rate-limit.ts`); needs `SUPABASE_SERVICE_ROLE_KEY`.
- **Google login**: Providers → Google with the OAuth client; redirect URLs as in `.env.example`.
