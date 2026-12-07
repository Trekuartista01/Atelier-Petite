-- =============================================================================
-- 1. Banners: the homepage hero / feature banners, edited in Zana's admin.
--    Columns mirror the Banner type in types/shop.ts. "if not exists": if her admin already
--    created a banners table, check its columns against lib/data/source.ts (fetchBanners).
-- 2. Rate limits: a fixed-window counter the server uses to throttle its own endpoints
--    (place order, password reset, account delete, wishlist, profile/address writes).
--    Sign-in / sign-up / reset e-mails go straight to Supabase Auth and are limited there
--    (Auth → Rate Limits) together with the Turnstile CAPTCHA.
-- =============================================================================

create table if not exists public.banners (
  id           uuid primary key default gen_random_uuid(),
  placement    text not null check (placement in ('home_hero', 'home_feature')),
  eyebrow      text,
  title        text not null,
  title_accent text,
  body         text,
  cta_label    text not null,
  cta_href     text not null,
  image        text not null,       -- Storage path in product-images, a full URL, or a site path
  image_alt    text not null default '',
  is_active    boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists banners_updated_at on public.banners;
create trigger banners_updated_at before update on public.banners
  for each row execute function public.set_updated_at();

alter table public.banners enable row level security;

drop policy if exists banners_read on public.banners;
create policy banners_read on public.banners for select using (is_active or public.is_admin());
drop policy if exists banners_admin on public.banners;
create policy banners_admin on public.banners for all using (public.is_admin_mfa()) with check (public.is_admin_mfa());

-- The two banners the homepage shows today, so it keeps working until the client edits them.
insert into public.banners (placement, title, title_accent, body, cta_label, cta_href, image, image_alt, sort_order)
select * from (values
  ('home_hero', 'L’élégance', 'en miniature',
   'Veshje të zgjedhura me kujdes për momentet më të bukura të fëmijëve tuaj.',
   'Zbulo koleksionin', '/koleksionet/the-winter-edit', '/images/hero-banner.jpg',
   'Vajzë me fustan tweed të kuq me fjongo kadifeje, e ulur në një kolltuk të bardhë', 1),
  ('home_feature', 'The Winter', 'Edit',
   'Tweed, tyl dhe kadife në nuancat e dimrit — modele për festat, të zgjedhura një nga një.',
   'Zbulo koleksionin', '/koleksionet/the-winter-edit', '/images/detail-red-tweed.jpg',
   'Detaje tweed, tyl dhe kadife nga koleksioni i dimrit', 2)
) as v(placement, title, title_accent, body, cta_label, cta_href, image, image_alt, sort_order)
where not exists (select 1 from public.banners);

update public.banners set eyebrow = 'Koleksion i veçantë'
where placement = 'home_feature' and eyebrow is null and title = 'The Winter';

-- -----------------------------------------------------------------------------
-- Collections: the three the site launched with, only while the table is empty
-- (Zana's admin edits or replaces them and links products to them).
-- -----------------------------------------------------------------------------
insert into public.collections (slug, name, name_accent, eyebrow, description, season, cover_image, gallery, is_featured, sort_order)
select * from (values
  ('the-winter-edit', 'The Winter', 'Edit', 'Koleksion i veçantë',
   'Tweed, tyl dhe kadife në nuancat e dimrit — modele për festat, të zgjedhura një nga një.',
   'Dimër 2025', '/images/model-plaid-tutu.jpg',
   '[{"src":"/images/detail-black-tweed.jpg","alt":"Tweed bardhezi me kopsa perlash dhe tyl i zi"},{"src":"/images/detail-blush-knit.jpg","alt":"Triko rozë me volan mbi tyl krem"},{"src":"/images/detail-red-tweed.jpg","alt":"Tweed i kuq me fjongo kadifeje"},{"src":"/images/detail-red-plaid.jpg","alt":"Xhaketë kareto me pompon kadifeje mbi fund tyli bordo"}]'::jsonb,
   true, 1),
  ('raste-te-vecanta', 'Raste të', 'veçanta', 'Veshje për ceremoni',
   'Fustane dhe komplete për pagëzime, dasma dhe festa familjare — elegancë e qetë për ditët që mbahen mend.',
   'Gjatë gjithë vitit', '/images/detail-black-tweed.jpg',
   '[{"src":"/images/model-red-tweed.jpg","alt":"Vajzë me fustan tweed të kuq me fjongo"},{"src":"/images/detail-black-tweed.jpg","alt":"Tweed bardhezi me kopsa perlash dhe tyl i zi"}]'::jsonb,
   false, 2),
  ('petite-collection', 'Petite', 'collection', 'Për çdo ditë',
   'Pambuk i butë dhe triko delikate për ditët e zakonshme — rehati, thjeshtësi dhe detaje të vogla që bëjnë diferencën.',
   'Gjatë gjithë vitit', '/images/model-blush-knit.jpg',
   '[{"src":"/images/detail-blush-knit.jpg","alt":"Triko rozë me volan mbi tyl krem"}]'::jsonb,
   false, 3)
) as v(slug, name, name_accent, eyebrow, description, season, cover_image, gallery, is_featured, sort_order)
where not exists (select 1 from public.collections);

-- -----------------------------------------------------------------------------
-- Rate limits
-- -----------------------------------------------------------------------------
create table if not exists public.rate_limits (
  key           text not null,
  window_start  timestamptz not null,
  hits          integer not null default 0,
  primary key (key, window_start)
);

-- RLS on with no policies: only the service role (server) can touch it.
alter table public.rate_limits enable row level security;

-- Counts one hit for p_key in the current window; true = allowed, false = over the limit.
create or replace function public.rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;

  -- Housekeeping: drop this key's old windows.
  delete from public.rate_limits where key = p_key and window_start < v_window;

  return v_hits <= p_limit;
end $$;

revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;
