# Claude Code prompt: Atelier Petite, launch setup (COD, own checkout, shared Supabase)

Paste everything below the line into Claude Code, run from the `atelier-petite-website` folder.
Work through the tasks in order. Stop after each task, show me the diff, and wait for my OK before the next one.

---

## Context

This is the Atelier Petite storefront (Next.js 16 App Router + Supabase, Vercel). Read `AGENTS.md`,
`INTEGRATION.md` and `supabase/migrations/` first.

Decisions (Dec 7, 2026), these override anything older in the repo or docs:

- **Domain:** `atelierpetit.shop` (not `atelierpetite.com`). Zana's admin will live on its own
  subdomain, e.g. `admin.atelierpetit.shop`, as a separate Vercel project.
- **Checkout is ours.** For launch, customers order on this site: `/shporta` → `/pagesa` →
  `place_order()` → `/pagesa/sukses`. Zana's checkout is NOT used at launch.
- **Cash on delivery only** (`para_ne_dore`) at launch. Card payment (Raiffeisen) comes in about
  2 weeks and will go through Zana's checkout via the existing `ZANA_SHOP_ORDER_URL` handoff
  (order created here, her checkout loads it by `order_id` and takes payment). Keep that code path,
  just leave it switched off (env empty).
- **Accounts are required.** No guest checkout. Keep `requireUser()` and the `place_order()` grants as they are.
- **One Supabase project** shared with Zana (new, empty project; our migrations are the schema).
  **Zana's admin is the only admin.** It manages products, variants, stock, images, collections,
  banners and order status in the same tables.
- Shipping: Kosovo only.

## Tasks

### 1. Domain
Replace `atelierpetite.com` with `atelierpetit.shop` everywhere it is used as the site domain or email
domain (`lib/config.ts`, `lib/site.ts`, `content/sq.ts`, `.env.example` incl. `EMAIL_FROM`,
`NEXT_PUBLIC_SITE_URL`, docs). Don't change the brand name "Atelier Petite".

### 2. Cash on delivery only
- New migration (do NOT edit existing migration files): `place_order()` raises `payment_method_disabled`
  unless `p_payment_method = 'para_ne_dore'`. Drive it from a setting
  (e.g. `settings.card_payments_enabled boolean default false`) so card can be switched on later
  without another migration. Keep the enum values.
- `app/pagesa/actions.ts`: accept only `para_ne_dore` while card is off; map the new error.
- Checkout UI: show only "Para në dorë" (hide card and Apple Pay) while card is off.

### 3. Success page and order flow
- With `ZANA_SHOP_ORDER_URL` empty, confirm the customer lands on `/pagesa/sukses` with order number,
  items, total and delivery address, plus a link to `/llogaria/porosite`.
- Logged-out user who goes to `/pagesa` or presses checkout in the cart: sent to `/hyr` and returned to
  `/pagesa` after login (also after Google login via `/auth/callback`), with the cart intact.
  Fix whatever doesn't do this. Only allow same-site relative return paths (no open redirect).

### 4. Turn off this site's /admin
Zana's admin replaces it. Make `/admin` redirect to `NEXT_PUBLIC_ADMIN_URL` (new env, e.g.
`https://admin.atelierpetit.shop`) or 404 if empty. Don't delete the admin code yet; just make it
unreachable in production. Keep all DB-side admin pieces (`is_admin()`, `is_admin_mfa()`, RLS,
triggers) because Zana's admin relies on them.

### 5. Real data, no mock in production
`lib/data/` falls back to `lib/mock/` data. Make sure that when the Supabase env vars are set, nothing
reads mock data (catalogue, banners, collections, orders, settings), and production never silently
shows mock products. Show a proper empty state instead.

### 6. Seed + migration check
- Make sure all migrations run cleanly, in order, on a **fresh empty** Supabase project.
- Add `supabase/seed.sql` with the minimum to start: `settings` row (shipping fee, Kosovo),
  categories for girls 2–10, and the public Storage bucket `product-images`. No fake products.
- Write the exact setup steps into `SUPABASE_SETUP.md` (link + push, or SQL editor order).

### 7. Update INTEGRATION.md for Zana
Rewrite it around the decisions above, in short sections:
- What she builds now: the admin only, on the shared tables. Admin login = Supabase Auth user with
  `profiles.role = 'admin'` + MFA (TOTP); all writes as that user so RLS applies. No service-role key
  in the browser; if her Express server needs it, server-side only, and every route checks the admin.
- Tables her admin writes (products, product_variants, categories, collections, product_collections,
  banners, orders.status / payment_status) and what she must NOT change without telling us.
- Cancelling sets `status = 'e_anuluar'`; the trigger returns stock, she must not adjust stock by hand.
- Images go to the `product-images` bucket.
- After saves: `POST /api/revalidate` with `x-webhook-secret`.
- Order emails: the storefront's `/api/webhooks/order-created` sends them; her admin doesn't.
- Card payment later: `ZANA_SHOP_ORDER_URL` handoff, she loads the order by id, never trusts the URL,
  sets `payment_status = 'e_paguar'` + `payment_reference`.
Remove the "open questions" that are now answered.

### 8. Verify
Run `npm run lint`, typecheck and `npm run build`; fix what fails. List any env vars that must be set
in Vercel (server-only vs public). Don't deploy, don't commit secrets, don't push.
