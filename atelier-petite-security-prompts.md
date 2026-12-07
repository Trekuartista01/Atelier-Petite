# Atelier Petite: account security prompts

Run these in order, one at a time. Each one ends with a check before the next starts.
Context for every prompt: Next.js 16 (App Router, `cacheComponents`), `@supabase/ssr`, Supabase schema in
`supabase/migrations/20261124120000_init.sql` (profiles.role, is_admin(), RLS on all tables).
Don't change the design or the Albanian copy unless a prompt says so. New user-facing strings go in `content/sq.ts`.

---

## Prompt 1: Server-side auth foundation

Add real server-side auth. Everything after this depends on it.

1. Create `lib/supabase/server.ts`: `createSupabaseServerClient()` using `createServerClient` from `@supabase/ssr` and
   `cookies()` from `next/headers` (getAll/setAll; setAll wrapped in try/catch for Server Components).
2. Create `proxy.ts` at the project root (Next 16's name for middleware): refreshes the Supabase session on every
   request by calling `supabase.auth.getUser()` and writing refreshed cookies to the response. Matcher skips
   `_next/static`, `_next/image`, images, fonts and `favicon`. The proxy only refreshes the session. It is NOT the
   security check (Next has had middleware bypass bugs before).
3. Create `lib/auth/server.ts` with:
   - `getCurrentUser()`: `supabase.auth.getUser()` (never `getSession()` on the server), returns user or null.
   - `requireUser(returnTo)`: redirects to `/hyr?kthehu=…` (through `safeReturnPath`) when there is no user.
   - `requireAdmin()`: requireUser, then reads `profiles.role` for that user with the server client. Not admin:
     `notFound()` (don't reveal that /admin exists).
4. `app/llogaria/layout.tsx`: call `requireUser()` on the server before rendering `AccountShell`. Keep the existing
   client redirect as a UX fallback only.
5. `app/admin/layout.tsx`: call `requireAdmin()` on the server before rendering `AdminShell`.
6. Make it work with `cacheComponents`: auth reads stay inside Suspense / dynamic boundaries. Don't cache anything
   that depends on the user.

Check: logged out, `/llogaria` and `/admin` redirect / 404 on the server (test with JavaScript disabled, and with
curl: no account HTML in the response). `npm run build` passes.

---

## Prompt 2: Remove the dev admin bypass, add admin MFA

1. `lib/admin/access.ts`: delete the `showDevTools ||` shortcut and the `ADMIN_EMAILS` list. The client-side
   `isAdminUser()` becomes UI-only (hide links) and reads the role from a server-provided value, never from
   localStorage.
2. `showDevTools` must be false in every production build: make it `process.env.NODE_ENV === "development"` only.
   Remove `NEXT_PUBLIC_DEV_TOOLS` from `.env.example` (and tell me to delete it from `.env.local` and Vercel).
   Dev tools must never grant access to anything, only show review helpers locally.
3. Delete `components/dev/AuthDevToggle.tsx`, the demo-account sign-in fallbacks in `AuthForms.tsx`
   (`GoogleButton` demo path, `demoNote`) and the `getDemoAccount()` wiring in `app/layout.tsx`.
4. Admin MFA (Supabase TOTP):
   - Page `/admin/mfa`: enroll (QR code from `supabase.auth.mfa.enroll({ factorType: 'totp' })`) and verify.
   - `requireAdmin()` also requires `aal2` (`supabase.auth.mfa.getAuthenticatorAssuranceLevel()`). Admin at aal1:
     redirect to `/admin/mfa`.
   - Add an RLS-level check too: a helper `public.is_admin()` variant that also requires
     `(auth.jwt()->>'aal') = 'aal2'`, used by all admin write policies. Put it in a NEW migration file. Don't edit
     the init migration.

Check: a normal customer gets 404 on /admin. The admin without MFA is sent to /admin/mfa. An admin write from an aal1
session is rejected by the database (test with the Supabase client in the browser console).

---

## Prompt 3: Real email/password auth

Replace the mocks in `components/auth/AuthForms.tsx` and `components/pages/AuthPages.tsx`:

1. Login: `signInWithPassword`. On failure, show one generic message (`t.login.invalid`): never say whether the email
   exists. Unconfirmed email: say to check the inbox and offer "resend" (`auth.resend`).
2. Register: `signUp` with `options.data` = first_name, last_name, phone (the `handle_new_user` trigger already reads
   these) and `emailRedirectTo` = `${NEXT_PUBLIC_SITE_URL}/auth/callback?kthehu=/llogaria`. After submit, show a
   "check your email" state instead of logging in. Never pass `role` in metadata.
3. `/auth/callback`: also handle email-confirmation and recovery links (`token_hash` + `type` →
   `verifyOtp`). Recovery goes to `/rivendos-fjalekalimin`. Keep `safeReturnPath`.
4. Forgot password: `resetPasswordForEmail` with redirect to the callback. Always show the same success message,
   whether or not the account exists.
5. Reset password: only works with a valid recovery session; `updateUser({ password })`, then sign out other
   sessions (`signOut({ scope: 'others' })`) and go to /llogaria.
6. Password rules stay as in `lib/validation/auth.ts` (8+, letter + number). Validate with zod on submit.
7. CAPTCHA: if `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set, render Cloudflare Turnstile on login, register and forgot
   password and pass `options.captchaToken` to Supabase. Without the key, the forms work without it.
8. Sign out: `supabase.auth.signOut()`, clear the local store, `router.refresh()`.

Check: wrong password fails; unconfirmed account can't log in; reset link works once and expires; no message reveals
whether an email is registered.

---

## Prompt 4: Account data from Supabase, real delete and email change

1. `store/auth.ts`: stop persisting `user` and `addresses` to localStorage. The store becomes a cache filled from
   Supabase. Remove `signIn(demo)`, `signUp` mock and the "user-…" mock ids.
2. Profile: read from `profiles`, save first_name / last_name / phone through a server action that calls
   `requireUser()`, validates with `profileSchema` and updates only the user's own row.
3. Email change: `supabase.auth.updateUser({ email })` → "check both inboxes" message. Show the new email only after
   it is confirmed.
4. Addresses: CRUD on the `addresses` table (RLS already limits to own rows). Keep the one-default rule in a server
   action. Every action validates with zod and calls `requireUser()`.
5. Wishlist: `wishlist_items` table for logged-in users. Logged-out wishlist can stay in localStorage and is merged
   into the table after login.
6. Orders (account): `/llogaria/porosite` and `[id]` read from `orders` + `order_items` with the server client. An
   order id that isn't the user's gives 404 (RLS returns nothing; don't show a different error).
7. Delete account: `POST /api/llogaria/fshi`. Server route: `requireUser()`, user must type the confirmation word,
   then `auth.admin.deleteUser(user.id)` with `SUPABASE_SERVICE_ROLE_KEY` (server-only file, `import "server-only"`).
   Orders stay for accounting (`user_id` → null, already in the schema). Then sign out and go home.
8. Service role key: used only in files under `lib/server/` with `import "server-only"`. Grep the client bundle after
   build to confirm it isn't there.

Check: log in as user A, copy an order/address id, log in as user B: B can't see or change it (UI and direct
Supabase calls). Delete account removes the auth user and the profile; old orders remain with no user.

---

## Prompt 5: Headers, dependencies, final hardening

1. `next.config.ts` `headers()` for all routes:
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
   - `X-Frame-Options: DENY`
2. CSP: use Next's nonce approach in `proxy.ts`. Allow self, the Supabase URL (https + wss), Google sign-in,
   Cloudflare Turnstile, Meta Pixel (`connect.facebook.net`, `www.facebook.com`) and Resend nothing (server-side).
   Always include `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.
   If the nonce approach conflicts with `cacheComponents`, ship everything except `script-src` as enforced,
   `script-src` as `Content-Security-Policy-Report-Only`, and tell me.
3. `/admin` and `/llogaria`: `Cache-Control: private, no-store` and `X-Robots-Tag: noindex`.
4. Update `next` to the latest 16.x patch, run `npm audit`, fix high/critical issues. Report what changed.
5. Supabase functions: new migration setting `search_path = ''` on every `security definer` function, with
   `public.`-qualified names inside.
6. Final grep: no `NEXT_PUBLIC_` secret, no `getSession()` on the server, no `user_metadata` used for permissions,
   no remaining "Milestone 2" auth TODOs.

Check: securityheaders.com grade A on the preview deploy; site, Google login, Meta Pixel (after cookie consent) and
image uploads still work.

---

## Supabase dashboard (by hand, no code)

- Authentication → Sign In / Providers → Email: confirm email ON, secure email change ON, secure password change ON,
  minimum password length 8, leaked password protection ON.
- Authentication → URL Configuration: Site URL = production domain. Redirect URLs = production `/auth/callback`,
  `http://localhost:3000/auth/callback`, Vercel preview pattern only if needed.
- Authentication → Attack Protection: CAPTCHA (Turnstile) ON with the secret key. Check the rate limits.
- Authentication → Multi-Factor: TOTP enabled.
- Authentication → Email: custom SMTP via Resend (so confirmation emails come from atelierpetite.shop and aren't
  rate-limited).
- Make the owner admin: `update public.profiles set role = 'admin' where email = '<owner email>';`, then enroll MFA.
- Advisors → Security Advisor: zero warnings.
- Vercel: delete `NEXT_PUBLIC_DEV_TOOLS`; `SUPABASE_SERVICE_ROLE_KEY` only in Production/Preview server env.
