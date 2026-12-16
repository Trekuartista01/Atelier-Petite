-- ===========================================================================
-- Guest checkout: orders without an account (orders.user_id is null).
--
--   create_order()       internal: the one place that prices, reserves stock and writes an order.
--                        Not executable by any API role.
--   place_order()        signed-in customers. Same signature, errors and grants as before.
--   place_guest_order()  guests. Cash on delivery only. service_role only: the storefront's server calls
--                        it after its rate limits and bot checks (app/pagesa/actions.ts), so a bot can't
--                        reserve stock directly with the public key.
--
-- No table or RLS changes: a guest order (user_id null) is readable by admins and the service role only.
-- ===========================================================================

-- Body of place_order() from 20261209120000_free_shipping_threshold.sql, with the user and the address passed in.
create or replace function public.create_order(
  p_user           uuid,                  -- null = guest
  p_items          jsonb,                 -- [{ "variant_id": "...", "quantity": 2 }, ...]
  p_addr           public.addresses,      -- copied onto the order; only the address fields are read
  p_payment_method public.payment_method,
  p_contact_email  text,
  p_contact_phone  text
) returns public.orders
language plpgsql security invoker set search_path = '' as $$
declare
  v_settings public.settings;
  v_order    public.orders;
  v_subtotal integer := 0;
  v_line     record;
  v_shipping integer;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'empty_cart'; end if;
  if (select count(distinct i->>'variant_id') from jsonb_array_elements(p_items) i) <> jsonb_array_length(p_items) then
    raise exception 'duplicate_items';
  end if;

  select * into v_settings from public.settings;
  if not found then raise exception 'settings_missing'; end if;

  if p_payment_method <> 'para_ne_dore' and not v_settings.card_payments_enabled then
    raise exception 'payment_method_disabled';
  end if;
  if p_payment_method = 'apple_pay' and not v_settings.apple_pay_enabled then raise exception 'apple_pay_disabled'; end if;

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

  v_shipping := case
    when v_settings.free_shipping_threshold is not null and v_subtotal >= v_settings.free_shipping_threshold then 0
    else v_settings.shipping_fee
  end;

  insert into public.orders (
    user_id, payment_method, subtotal, shipping_fee, total, country,
    shipping_full_name, shipping_phone, shipping_city, shipping_street, shipping_postal_code, shipping_notes,
    contact_email, contact_phone
  ) values (
    p_user, p_payment_method, v_subtotal, v_shipping, v_subtotal + v_shipping, p_addr.country,
    p_addr.full_name, p_addr.phone, p_addr.city, p_addr.street, p_addr.postal_code, p_addr.notes,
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

revoke all on function public.create_order(uuid, jsonb, public.addresses, public.payment_method, text, text)
  from public, anon, authenticated, service_role;

create or replace function public.place_order(
  p_items          jsonb,
  p_address_id     uuid,
  p_payment_method public.payment_method,
  p_contact_email  text,
  p_contact_phone  text
) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_addr public.addresses;
begin
  if v_user is null then raise exception 'not_authenticated' using errcode = '28000'; end if;

  select * into v_addr from public.addresses where id = p_address_id and user_id = v_user;
  if not found then raise exception 'address_not_found'; end if;

  return public.create_order(v_user, p_items, v_addr, p_payment_method, p_contact_email, p_contact_phone);
end $$;

-- Unchanged, restated so this file stands on its own.
revoke all on function public.place_order(jsonb, uuid, public.payment_method, text, text) from public, anon;
grant execute on function public.place_order(jsonb, uuid, public.payment_method, text, text) to authenticated;

create or replace function public.place_guest_order(
  p_items         jsonb,
  p_full_name     text,
  p_phone         text,
  p_city          text,
  p_street        text,
  p_postal_code   text,
  p_notes         text,
  p_contact_email text,
  p_contact_phone text
) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_addr public.addresses;
begin
  -- The server validates the formats (zod); this is the floor for any caller.
  if coalesce(length(trim(p_full_name)), 0) not between 2 and 120
    or coalesce(length(trim(p_phone)), 0) not between 8 and 30
    or coalesce(length(trim(p_city)), 0) not between 2 and 80
    or coalesce(length(trim(p_street)), 0) not between 5 and 160
    or coalesce(length(p_postal_code), 0) > 10
    or coalesce(length(p_notes), 0) > 300
  then raise exception 'invalid_address'; end if;
  if coalesce(length(trim(p_contact_email)), 0) not between 3 and 254
    or position('@' in p_contact_email) = 0
    or coalesce(length(trim(p_contact_phone)), 0) not between 8 and 30
  then raise exception 'invalid_contact'; end if;

  v_addr.full_name   := trim(p_full_name);
  v_addr.phone       := trim(p_phone);
  v_addr.city        := trim(p_city);
  v_addr.street      := trim(p_street);
  v_addr.postal_code := nullif(trim(p_postal_code), '');
  v_addr.notes       := nullif(trim(p_notes), '');
  v_addr.country     := 'XK';

  return public.create_order(null, p_items, v_addr, 'para_ne_dore', trim(p_contact_email), trim(p_contact_phone));
end $$;

revoke all on function public.place_guest_order(jsonb, text, text, text, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.place_guest_order(jsonb, text, text, text, text, text, text, text, text) to service_role;
