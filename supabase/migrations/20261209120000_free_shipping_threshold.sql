-- ===========================================================================
-- Free shipping from a threshold (50 € at launch).
--
-- settings.free_shipping_threshold (cents): orders whose subtotal reaches it ship free; null = no free
-- shipping. place_order() applies the same rule as the storefront (lib/cart.ts shippingFee), so the total
-- shown at checkout is the total charged.
-- ===========================================================================

alter table public.settings
  add column free_shipping_threshold integer check (free_shipping_threshold is null or free_shipping_threshold >= 0);

comment on column public.settings.free_shipping_threshold is
  'Subtotal (cents) from which shipping is free. null = shipping_fee on every order.';

update public.settings set free_shipping_threshold = 5000 where id;

-- Same function as in 20261207130000_cash_on_delivery_only.sql (same signature, so grants are kept), with
-- v_shipping: 0 once the subtotal reaches settings.free_shipping_threshold.
create or replace function public.place_order(
  p_items          jsonb,                 -- [{ "variant_id": "...", "quantity": 2 }, ...]
  p_address_id     uuid,
  p_payment_method public.payment_method,
  p_contact_email  text,
  p_contact_phone  text
) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_user     uuid := auth.uid();
  v_addr     public.addresses;
  v_settings public.settings;
  v_order    public.orders;
  v_subtotal integer := 0;
  v_line     record;
  v_shipping integer;
begin
  if v_user is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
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

  select * into v_addr from public.addresses where id = p_address_id and user_id = v_user;
  if not found then raise exception 'address_not_found'; end if;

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
    v_user, p_payment_method, v_subtotal, v_shipping, v_subtotal + v_shipping, v_addr.country,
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

-- Unchanged, restated so this file stands on its own.
revoke all on function public.place_order(jsonb, uuid, public.payment_method, text, text) from public, anon;
grant execute on function public.place_order(jsonb, uuid, public.payment_method, text, text) to authenticated;
