-- =============================================================================
-- Atelier Petite: initial schema (Milestone 2)
--
-- Mirrors types/shop.ts (snake_case here, camelCase in TS). Money = integer euro cents.
-- Security model:
--   * Customers never write orders/stock directly: they call place_order(), which
--     re-reads prices and stock from the database and reserves stock atomically.
--   * Card payments are marked paid ONLY by the server (service role) after the bank
--     confirms; cash-on-delivery is confirmed by an admin.
--   * Admins = profiles.role = 'admin'; every admin write is checked by RLS via is_admin().
--   * admin_notifications are filled by triggers and streamed to the admin via Realtime.
--
-- Run with: supabase db push   (or paste into the SQL editor).
-- Then: supabase/seed.sql, and promote the owner:
--   update public.profiles set role = 'admin' where email = '<owner email>';
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('customer', 'admin');
create type public.order_status as enum ('e_re', 'ne_pergatitje', 'e_derguar', 'e_dorezuar', 'e_anuluar');
create type public.payment_method as enum ('kartele', 'apple_pay', 'para_ne_dore');
create type public.payment_status as enum ('ne_pritje', 'e_paguar', 'deshtoi', 'e_rimbursuar');
create type public.review_status as enum ('ne_pritje', 'aprovuar', 'refuzuar');
create type public.notification_type as enum ('porosi_e_re', 'vleresim_i_ri', 'stok_i_ulet');

-- Sizes sold: girls 2–10 only (SIZE_LABELS in types/shop.ts).
create domain public.size_label as text
  check (value in ('2 vjeç','3 vjeç','4 vjeç','5 vjeç','6 vjeç','7 vjeç','8 vjeç','9 vjeç','10 vjeç'));

-- Kosovo only for now; add 'AL' here (and to settings.countries) to open Albania.
create domain public.country_code as text check (value in ('XK'));

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  first_name  text not null default '',
  last_name   text not null default '',
  phone       text,
  role        public.user_role not null default 'customer',
  created_at  timestamptz not null default now()
);

-- is_admin() is security definer so RLS policies can call it without recursing into profiles' own policies.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- New auth user (email signup or Google) → profile. Google sends given_name / family_name / full_name.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  full_name text := coalesce(meta->>'full_name', meta->>'name', '');
begin
  insert into public.profiles (id, email, first_name, last_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(meta->>'given_name', meta->>'first_name', split_part(full_name, ' ', 1), ''),
    coalesce(meta->>'family_name', meta->>'last_name', nullif(substr(full_name, length(split_part(full_name, ' ', 1)) + 2), ''), ''),
    nullif(coalesce(new.phone, meta->>'phone'), '')
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Settings (single row)
-- ---------------------------------------------------------------------------
create table public.settings (
  id                 boolean primary key default true check (id),
  shipping_fee       integer not null check (shipping_fee >= 0),
  currency           text not null default 'EUR' check (currency = 'EUR'),
  countries          text[] not null default array['XK'],
  apple_pay_enabled  boolean not null default false,
  low_stock_threshold integer not null default 3,
  updated_at         timestamptz not null default now()
);
create trigger settings_updated_at before update on public.settings for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name        text not null,
  sort_order  integer not null default 0
);

create table public.collections (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name         text not null,
  name_accent  text,
  eyebrow      text,
  description  text not null default '',
  season       text,
  cover_image  text not null,
  gallery      jsonb not null default '[]'::jsonb,  -- [{ "src": "...", "alt": "..." }]
  is_featured  boolean not null default false,
  sort_order   integer not null default 0
);

create table public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name          text not null,
  description   text not null default '',
  material      text,
  care          text,
  price         integer not null check (price > 0),
  sale_price    integer check (sale_price is null or (sale_price > 0 and sale_price < price)),
  category_id   uuid not null references public.categories (id),
  images        text[] not null default '{}',   -- first = primary, second = hover; Storage paths or URLs
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index products_category_idx on public.products (category_id) where is_published;
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();

create table public.product_collections (
  product_id     uuid not null references public.products (id) on delete cascade,
  collection_id  uuid not null references public.collections (id) on delete cascade,
  primary key (product_id, collection_id)
);

create table public.product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  size_label  public.size_label not null,
  age_group   text not null check (age_group in ('2-4v', '5-7v', '8-10v')),
  stock       integer not null default 0 check (stock >= 0),
  sku         text not null unique,
  unique (product_id, size_label)
);

-- ---------------------------------------------------------------------------
-- Customer data
-- ---------------------------------------------------------------------------
create table public.addresses (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  full_name    text not null,
  phone        text not null,
  city         text not null,
  street       text not null,
  postal_code  text,
  notes        text,
  country      public.country_code not null default 'XK',
  is_default   boolean not null default false,
  created_at   timestamptz not null default now()
);
create unique index addresses_one_default on public.addresses (user_id) where is_default;

create table public.wishlist_items (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
create sequence public.order_number_seq start 10300;

create table public.orders (
  id                    uuid primary key default gen_random_uuid(),
  order_number          text not null unique default ('AP-' || nextval('public.order_number_seq')),
  user_id               uuid references public.profiles (id) on delete set null,  -- kept for accounting if the account is deleted
  status                public.order_status not null default 'e_re',
  payment_method        public.payment_method not null,
  payment_status        public.payment_status not null default 'ne_pritje',
  payment_reference     text,           -- bank transaction id (card / Apple Pay)
  paid_at               timestamptz,
  subtotal              integer not null check (subtotal >= 0),
  shipping_fee          integer not null check (shipping_fee >= 0),
  total                 integer not null check (total = subtotal + shipping_fee),
  country               public.country_code not null default 'XK',
  -- Address snapshot (addresses can change later)
  shipping_full_name    text not null,
  shipping_phone        text not null,
  shipping_city         text not null,
  shipping_street       text not null,
  shipping_postal_code  text,
  shipping_notes        text,
  contact_email         text not null,
  contact_phone         text not null,
  tracking_number       text,           -- Express waybill
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

create table public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders (id) on delete cascade,
  product_id    uuid references public.products (id) on delete set null,
  variant_id    uuid references public.product_variants (id) on delete set null,
  product_name  text not null,
  product_slug  text not null,
  size_label    public.size_label not null,
  image         text not null,
  unit_price    integer not null check (unit_price >= 0),
  quantity      integer not null check (quantity between 1 and 10)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

create table public.order_status_events (
  id          bigint generated always as identity primary key,
  order_id    uuid not null references public.orders (id) on delete cascade,
  status      public.order_status not null,
  at          timestamptz not null default now(),
  changed_by  uuid references public.profiles (id) on delete set null
);
create index order_status_events_order_idx on public.order_status_events (order_id, at);

-- ---------------------------------------------------------------------------
-- Reviews & admin notifications
-- ---------------------------------------------------------------------------
create table public.reviews (
  id                 uuid primary key default gen_random_uuid(),
  product_id         uuid not null references public.products (id) on delete cascade,
  user_id            uuid not null references public.profiles (id) on delete cascade,
  author_name        text not null,
  rating             smallint not null check (rating between 1 and 5),
  title              text check (char_length(title) <= 80),
  body               text not null check (char_length(body) between 10 and 1500),
  verified_purchase  boolean not null default false,
  status             public.review_status not null default 'ne_pritje',
  reply              text,
  created_at         timestamptz not null default now(),
  unique (product_id, user_id)   -- one review per customer per product
);
create index reviews_product_idx on public.reviews (product_id) where status = 'aprovuar';

create table public.admin_notifications (
  id          uuid primary key default gen_random_uuid(),
  type        public.notification_type not null,
  title       text not null,
  body        text not null default '',
  href        text not null,
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);
create index admin_notifications_unread_idx on public.admin_notifications (created_at desc) where not read;

-- ---------------------------------------------------------------------------
-- place_order(): the only way a customer creates an order.
-- Prices, sale prices, shipping fee and stock come from the database, never from the client.
-- ---------------------------------------------------------------------------
create or replace function public.place_order(
  p_items          jsonb,                 -- [{ "variant_id": "...", "quantity": 2 }, ...]
  p_address_id     uuid,
  p_payment_method public.payment_method,
  p_contact_email  text,
  p_contact_phone  text
) returns public.orders
language plpgsql security definer set search_path = public as $$
declare
  v_user     uuid := auth.uid();
  v_addr     public.addresses;
  v_settings public.settings;
  v_order    public.orders;
  v_subtotal integer := 0;
  v_line     record;
begin
  if v_user is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'empty_cart'; end if;
  if (select count(distinct i->>'variant_id') from jsonb_array_elements(p_items) i) <> jsonb_array_length(p_items) then
    raise exception 'duplicate_items';
  end if;
  if p_payment_method = 'apple_pay' and not (select apple_pay_enabled from public.settings) then raise exception 'apple_pay_disabled'; end if;

  select * into v_addr from public.addresses where id = p_address_id and user_id = v_user;
  if not found then raise exception 'address_not_found'; end if;

  select * into v_settings from public.settings;

  -- Lock the variants in a stable order (avoids deadlocks between concurrent checkouts) and validate.
  for v_line in
    select v.id as variant_id, v.stock, v.size_label, p.id as product_id, p.slug, p.name, p.images,
           coalesce(p.sale_price, p.price) as unit_price, (i->>'quantity')::int as quantity
    from jsonb_array_elements(p_items) i
    join public.product_variants v on v.id = (i->>'variant_id')::uuid
    join public.products p on p.id = v.product_id and p.is_published
    order by v.id
    for update of v
  loop
    if v_line.quantity is null or v_line.quantity < 1 or v_line.quantity > 10 then raise exception 'invalid_quantity'; end if;
    if v_line.stock < v_line.quantity then raise exception 'out_of_stock:%', v_line.variant_id; end if;
    v_subtotal := v_subtotal + v_line.unit_price * v_line.quantity;
  end loop;

  if (select count(*) from jsonb_array_elements(p_items) i
      join public.product_variants v on v.id = (i->>'variant_id')::uuid
      join public.products p on p.id = v.product_id and p.is_published) <> jsonb_array_length(p_items) then
    raise exception 'unknown_or_unpublished_item';
  end if;

  insert into public.orders (
    user_id, payment_method, subtotal, shipping_fee, total, country,
    shipping_full_name, shipping_phone, shipping_city, shipping_street, shipping_postal_code, shipping_notes,
    contact_email, contact_phone
  ) values (
    v_user, p_payment_method, v_subtotal, v_settings.shipping_fee, v_subtotal + v_settings.shipping_fee, v_addr.country,
    v_addr.full_name, v_addr.phone, v_addr.city, v_addr.street, v_addr.postal_code, v_addr.notes,
    p_contact_email, p_contact_phone
  ) returning * into v_order;

  insert into public.order_items (order_id, product_id, variant_id, product_name, product_slug, size_label, image, unit_price, quantity)
  select v_order.id, p.id, v.id, p.name, p.slug, v.size_label, coalesce(p.images[1], ''), coalesce(p.sale_price, p.price), (i->>'quantity')::int
  from jsonb_array_elements(p_items) i
  join public.product_variants v on v.id = (i->>'variant_id')::uuid
  join public.products p on p.id = v.product_id;

  -- Reserve stock (rows are already locked above).
  update public.product_variants v
  set stock = v.stock - (i->>'quantity')::int
  from jsonb_array_elements(p_items) i
  where v.id = (i->>'variant_id')::uuid;

  return v_order;
end $$;

revoke all on function public.place_order(jsonb, uuid, public.payment_method, text, text) from public, anon;
grant execute on function public.place_order(jsonb, uuid, public.payment_method, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Order triggers: status history, stock back on cancel, paid_at, admin notification
-- ---------------------------------------------------------------------------
create or replace function public.orders_after_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_events (order_id, status, changed_by) values (new.id, new.status, auth.uid());
    insert into public.admin_notifications (type, title, body, href)
    values (
      'porosi_e_re',
      'Porosi e re ' || new.order_number,
      new.shipping_full_name || ' · ' || to_char(new.total / 100.0, 'FM999990D00') || ' € · ' ||
        case new.payment_method when 'para_ne_dore' then 'Para në dorë' when 'apple_pay' then 'Apple Pay' else 'Kartelë' end,
      '/admin/porosite/' || new.id
    );
  elsif new.status is distinct from old.status then
    insert into public.order_status_events (order_id, status, changed_by) values (new.id, new.status, auth.uid());
    -- Cancelling returns the reserved stock.
    if new.status = 'e_anuluar' and old.status <> 'e_anuluar' then
      update public.product_variants v set stock = v.stock + oi.quantity
      from public.order_items oi where oi.order_id = new.id and oi.variant_id = v.id;
    end if;
  end if;
  return new;
end $$;

create trigger orders_after_insert after insert on public.orders for each row execute function public.orders_after_write();
create trigger orders_after_update after update on public.orders for each row execute function public.orders_after_write();

create or replace function public.orders_before_update() returns trigger
language plpgsql as $$
begin
  if new.payment_status = 'e_paguar' and old.payment_status <> 'e_paguar' and new.paid_at is null then
    new.paid_at := now();
  end if;
  return new;
end $$;
create trigger orders_set_paid_at before update on public.orders for each row execute function public.orders_before_update();

-- Low-stock notification when a variant crosses the threshold.
create or replace function public.variants_low_stock() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_threshold integer := coalesce((select low_stock_threshold from public.settings), 3);
  v_name text;
begin
  if new.stock <= v_threshold and old.stock > v_threshold then
    select name into v_name from public.products where id = new.product_id;
    insert into public.admin_notifications (type, title, body, href)
    values (
      'stok_i_ulet',
      'Stok i ulët: ' || v_name,
      case when new.stock = 0 then 'Madhësia ' || new.size_label || ' ka mbaruar.'
           else 'Madhësia ' || new.size_label || ': ' || new.stock || ' copë të mbetura.' end,
      '/admin/produktet/' || new.product_id
    );
  end if;
  return new;
end $$;
create trigger variants_low_stock after update of stock on public.product_variants for each row execute function public.variants_low_stock();

-- ---------------------------------------------------------------------------
-- Review triggers: server decides author name, verified purchase and initial status
-- ---------------------------------------------------------------------------
create or replace function public.reviews_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_profile public.profiles;
begin
  select * into v_profile from public.profiles where id = new.user_id;
  new.author_name := trim(v_profile.first_name || ' ' || coalesce(left(nullif(v_profile.last_name, ''), 1) || '.', ''));
  new.verified_purchase := exists (
    select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
    where o.user_id = new.user_id and oi.product_id = new.product_id and o.status <> 'e_anuluar'
  );
  if not public.is_admin() then
    new.status := 'ne_pritje';
    new.reply := null;
  end if;
  return new;
end $$;
create trigger reviews_before_insert before insert on public.reviews for each row execute function public.reviews_before_insert();

create or replace function public.reviews_after_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.admin_notifications (type, title, body, href)
  select 'vleresim_i_ri', 'Vlerësim i ri për miratim', new.author_name || ' · ' || new.rating || '★ · ' || p.name, '/admin/vleresimet'
  from public.products p where p.id = new.product_id;
  return new;
end $$;
create trigger reviews_after_insert after insert on public.reviews for each row execute function public.reviews_after_insert();

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles             enable row level security;
alter table public.settings             enable row level security;
alter table public.categories           enable row level security;
alter table public.collections          enable row level security;
alter table public.products             enable row level security;
alter table public.product_collections  enable row level security;
alter table public.product_variants     enable row level security;
alter table public.addresses            enable row level security;
alter table public.wishlist_items       enable row level security;
alter table public.orders               enable row level security;
alter table public.order_items          enable row level security;
alter table public.order_status_events  enable row level security;
alter table public.reviews              enable row level security;
alter table public.admin_notifications  enable row level security;

-- Profiles: own row; customers may edit only their name/phone (role is not updatable by them).
create policy profiles_select on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update using (id = auth.uid() or public.is_admin());
revoke update on public.profiles from authenticated;
grant update (first_name, last_name, phone) on public.profiles to authenticated;

-- Public catalogue reads; admin writes.
create policy settings_read on public.settings for select using (true);
create policy settings_admin on public.settings for update using (public.is_admin());

create policy categories_read on public.categories for select using (true);
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy collections_read on public.collections for select using (true);
create policy collections_admin on public.collections for all using (public.is_admin()) with check (public.is_admin());

create policy products_read on public.products for select using (is_published or public.is_admin());
create policy products_admin on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy product_collections_read on public.product_collections for select using (true);
create policy product_collections_admin on public.product_collections for all using (public.is_admin()) with check (public.is_admin());

create policy variants_read on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.is_published or public.is_admin()))
);
create policy variants_admin on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- Customers: their own addresses and wishlist.
create policy addresses_own on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy addresses_admin on public.addresses for select using (public.is_admin());

create policy wishlist_own on public.wishlist_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Orders: customers read their own (writes go through place_order); admins read and update.
create policy orders_own_read on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy orders_admin_update on public.orders for update using (public.is_admin()) with check (public.is_admin());

create policy order_items_read on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
create policy order_status_events_read on public.order_status_events for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);

-- Reviews: approved ones are public; customers see and write their own; admins moderate.
create policy reviews_read on public.reviews for select using (status = 'aprovuar' or user_id = auth.uid() or public.is_admin());
create policy reviews_insert_own on public.reviews for insert with check (user_id = auth.uid());
create policy reviews_admin on public.reviews for update using (public.is_admin()) with check (public.is_admin());
create policy reviews_admin_delete on public.reviews for delete using (public.is_admin());

-- Admin notifications: admins only.
create policy notifications_admin on public.admin_notifications for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Realtime: the admin dashboard subscribes to new notifications and order changes.
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.admin_notifications;
alter publication supabase_realtime add table public.orders;

-- ---------------------------------------------------------------------------
-- Storage: product photos (public read, admin write)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy product_images_read on storage.objects for select using (bucket_id = 'product-images');
create policy product_images_admin_insert on storage.objects for insert with check (bucket_id = 'product-images' and public.is_admin());
create policy product_images_admin_update on storage.objects for update using (bucket_id = 'product-images' and public.is_admin());
create policy product_images_admin_delete on storage.objects for delete using (bucket_id = 'product-images' and public.is_admin());
