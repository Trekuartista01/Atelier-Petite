# Atelier Petite: storefront

Online shop for Atelier Petite (girls' clothing, 2–10 years), at `atelierpetite.shop`.
Next.js 16 (App Router) + Supabase, hosted on Vercel.

**Zana (admin): start with [`ZANA.md`](ZANA.md).**

| Doc | For |
|---|---|
| [`ZANA.md`](ZANA.md) | Building the admin on the shared Supabase project |
| [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) | Setting up the Supabase project (migrations, seed, auth, webhooks) |
| [`supabase/add-product.sql`](supabase/add-product.sql) | Adding a product by hand (SQL Editor) until the admin is ready |
| [`.env.example`](.env.example) | Every environment variable |

## Run locally

```sh
npm install
cp .env.example .env.local   # fill in the Supabase URL and anon key
npm run dev                  # http://localhost:3000
```

Without Supabase keys, `npm run dev` shows sample products so the site can still be worked on.
Production never shows sample data.
