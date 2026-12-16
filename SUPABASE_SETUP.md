# Supabase setup (Atelier Petite)

One Supabase project is shared by this storefront and Zana's admin. These steps take an **empty**
project to a working shop. Do them once, in this order.

## 1. Create the project

- supabase.com → New project. Region: **Central EU (Frankfurt)**, closest to Kosovo.
- Save the database password in a password manager.

## 2. Run the migrations, in order

**Option A: SQL Editor (no tools needed).** Open each file from `supabase/migrations/`, paste it into
SQL Editor → New query, click Run, and wait for "Success" before the next one:

1. `20261124120000_init.sql`: tables, security rules (RLS), `place_order()`, the `product-images` bucket
2. `20261203120000_admin_mfa.sql`: admin changes need two-factor login
3. `20261203130000_account_data.sql`: account email sync, default address
4. `20261203140000_function_search_path.sql`: function hardening
5. `20261207120000_banners_rate_limits.sql`: homepage banners, rate-limit counter. Also adds the two
   starting banners and three collections (The Winter Edit, Raste të veçanta, Petite collection),
   using photos already on the site. Zana can edit or remove them in her admin.
6. `20261207130000_cash_on_delivery_only.sql`: cash on delivery only (`card_payments_enabled = false`)
7. `20261207140000_is_admin_mfa_anon_execute.sql`: lets visitors read the catalogue

**Option B: Supabase CLI.**

```sh
npx supabase login
npx supabase link --project-ref <project-ref>   # Settings → General → Reference ID
npx supabase db push                             # runs every file in supabase/migrations, in order
```

## 3. Run the seed

SQL Editor → paste all of `supabase/seed.sql` → Run. It creates:

- the **settings row**: shipping fee 300 (= 3,00 €, confirmed), Kosovo, cash on delivery;
- the categories **Fustane, Funde, Bluza, Komplete**;
- the `product-images` bucket (if it isn't there yet).

No products: Zana adds them in her admin. The seed is safe to run again; it never overwrites.
Without the settings row the site still loads, but **no order can be placed**.

## 4. Make Zana the admin

She signs up on the site first (normal account), then in SQL Editor:

```sql
update public.profiles set role = 'admin' where email = '<zana-email>';
```

Then she turns on two-factor login (an authenticator app) in her admin. Admin changes are refused
without it.

## 5. Authentication settings

**Authentication → URL Configuration**
- Site URL: `https://atelierpetite.shop`
- Redirect URLs: `https://atelierpetite.shop/**` and, for development, `http://localhost:3000/**`

**Authentication → Sign In / Providers**
- Email: on, with "Confirm email" on. "Secure email change" on.
- Google: on, with the Client ID and Secret from Google Cloud Console. In Google, the authorised
  redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.

**Authentication → Emails**: see [Emails](#emails) below. Required before launch: without your own
sender, customers never receive the sign-up confirmation and can't log in.

**Authentication → Rate Limits** (sign-in, sign-up and reset emails are limited here, not in the site:
the browser talks to Supabase directly)
- Sign-ups and sign-ins: about 30 per 5 minutes per IP
- Token verifications: about 30 per 5 minutes per IP
- Emails sent: about 30 per hour (only after custom SMTP is set up)

**Authentication → Attack Protection**
- CAPTCHA: on, provider **Cloudflare Turnstile**, paste the Turnstile **secret key**.
- Put the Turnstile **site key** in Vercel as `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (login, sign-up and
  forgot-password then show the check). Turn both on together: CAPTCHA on in Supabase without the
  site key in Vercel blocks every login.
- Guest checkout doesn't use Turnstile. It has its own checks in `app/pagesa/actions.ts`: limits per
  connection and phone number, a hidden field, a minimum time, and at most 10 pieces per order.

## 6. Database webhooks (Database → Webhooks)

| Name | Table / events | URL | Header |
|---|---|---|---|
| order-created | `orders`, Insert | `https://atelierpetite.shop/api/webhooks/order-created` | `x-webhook-secret: <ORDER_WEBHOOK_SECRET>` |
| order-status | `orders`, Update | `https://atelierpetite.shop/api/webhooks/order-status` | `x-webhook-secret: <ORDER_WEBHOOK_SECRET>` |
| catalogue-changed | `products`, `product_variants`, `product_collections`, `collections`, `categories`, `banners`, `settings`; Insert, Update, Delete | `https://atelierpetite.shop/api/revalidate` | `x-webhook-secret: <REVALIDATE_SECRET>` |

All are POST. Set the timeout of the two order webhooks to 5000 ms (sending an email can take longer than
the default second). `order-created` emails the shop and the customer about a new order. `order-status`
emails the customer when an order is on its way, delivered or cancelled; create it only after the migration
`…_order_status_emails.sql` is applied and the site is deployed. `catalogue-changed` makes changes from
Zana's admin show on the site right away (otherwise within minutes).

## 7. Keys for Vercel

Settings → API:
- Project URL → `NEXT_PUBLIC_SUPABASE_URL`
- anon / publishable key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- service_role / secret key → `SUPABASE_SERVICE_ROLE_KEY`. **Server only: never in a `NEXT_PUBLIC_`
  variable, never in chat or in git.** The site uses it for guest orders, the shared rate limits,
  account deletion and the order email.

The full list of variables is in `.env.example`.

## Emails

The shop sends two kinds of email, both through **Resend** (resend.com) from `atelierpetite.shop`:

| Email | Sent by | Needs |
|---|---|---|
| Sign-up confirmation, password reset, email change | Supabase Auth | SMTP settings + templates (step 3, 4) |
| Order confirmation to the customer, "Porosi e re" to the shop | the storefront (`/api/webhooks/order-created`) | Vercel keys + webhook (step 5) |
| On its way, delivered, cancelled (to the customer) | the storefront (`/api/webhooks/order-status`) | Vercel keys + webhook (step 5) |

1. **Resend account** → Domains → Add `atelierpetite.shop`. Resend shows DNS records (SPF, DKIM, and
   optionally DMARC). Add them where the domain's DNS is managed (the registrar, or Vercel → Domains if
   the domain uses Vercel's nameservers). Wait until Resend says **Verified**.
2. **Resend → API Keys** → create a key with "Sending access". It is shown once: put it straight into
   step 3 and Vercel (step 5); don't paste it in chat or commit it.
3. **Supabase → Authentication → Emails → SMTP Settings** → Enable custom SMTP:
   - Host `smtp.resend.com`, port `465`, username `resend`, password = the Resend API key
   - Sender email `porosi@atelierpetite.shop`, sender name `Atelier Petite`
   - Then **Authentication → Rate Limits**: emails sent ≈ 30 per hour.
4. **Supabase → Authentication → Emails → Templates**: for each one, set the subject and paste the
   whole file from `supabase/templates/` into the message body:

   | Template | File | Subject |
   |---|---|---|
   | Confirm signup | `confirmation.html` | Konfirmoni emailin tuaj · Atelier Petite |
   | Reset password | `recovery.html` | Rivendosni fjalëkalimin · Atelier Petite |
   | Change email address | `email_change.html` | Konfirmoni emailin e ri · Atelier Petite |
   | Magic link | `magic_link.html` | Lidhja juaj për hyrje · Atelier Petite |
   | Reauthentication | `reauthentication.html` | Kodi i verifikimit · Atelier Petite |
   | Invite user | `invite.html` | Ftesë për Atelier Petite |

5. **Order emails**, in Vercel (server-only variables), then redeploy:
   - `RESEND_API_KEY` = the Resend key
   - `EMAIL_FROM` = `Atelier Petite <porosi@atelierpetite.shop>`
   - `ADMIN_NOTIFY_EMAIL` = the inbox that gets "Porosi e re" (the shop owner)
   - `ORDER_WEBHOOK_SECRET` = a long random value (e.g. from a password generator)
   - `SUPABASE_SERVICE_ROLE_KEY` (already needed for other things)

   Then the **order-created** and **order-status** webhooks from section 6, both with the same
   `ORDER_WEBHOOK_SECRET` in their header.
6. **Test**: sign up with a new address → the Albanian confirmation email arrives; "Forgot password" →
   the reset email arrives; place an order → the customer and the shop both get an email.

## Check it worked

- Open the site: the homepage shows the banners, and `/dergesa` shows the 3,00 € fee.
- `/modelet` says "Modelet po vijnë së shpejti" until Zana publishes products.
- Sign up, confirm the email, add a product, and place a cash-on-delivery order: it appears in
  Zana's admin and she gets the email.
