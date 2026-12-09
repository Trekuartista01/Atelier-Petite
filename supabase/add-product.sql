-- ===========================================================================
-- Add ONE product by hand (until Zana's admin is ready).
--
-- 1. Upload the photos: Supabase → Storage → product-images → folder "products" → Upload.
--    Use simple file names, e.g. fustan-tweed-1.jpg, fustan-tweed-2.jpg.
-- 2. Change the values in the block below (marked ← ) and run it in SQL Editor.
-- 3. The product shows on the site within a few minutes.
--
-- Prices are in CENTS: 4990 = 49,90 €. Sizes are '12–18 muaj' (with an en dash), then '2 vjeç' … '10 vjeç'.
-- Run it again with another slug for the next product.
-- ===========================================================================

do $$
declare
  -- ← Change these -----------------------------------------------------------
  v_slug        text    := 'fustan-tweed-i-kuq';          -- web address: /produkt/fustan-tweed-i-kuq (a-z, 0-9, -)
  v_name        text    := 'Fustan tweed i kuq';
  v_description text    := 'Fustan tweed me fjongo kadifeje, i qepur me kujdes për raste të veçanta.';
  v_material    text    := '70% pambuk, 30% poliestër';   -- or null
  v_care        text    := 'Larje në dorë në 30°C.';      -- or null
  v_price       integer := 4990;                          -- 49,90 €
  v_sale_price  integer := null;                          -- e.g. 3990, or null (must be lower than the price)
  v_category    text    := 'fustane';                     -- fustane | funde | bluza | komplete
  v_collection  text    := 'the-winter-edit';             -- a collection slug, or null
  v_images      text[]  := array['products/fustan-tweed-1.jpg', 'products/fustan-tweed-2.jpg']; -- first = main photo
  -- Size → stock. Leave out sizes you don't have.
  v_stock       jsonb   := '{"2 vjeç": 3, "3 vjeç": 3, "4 vjeç": 2, "5 vjeç": 2, "6 vjeç": 1}';
  v_publish     boolean := true;                          -- false = saved but hidden
  -- ---------------------------------------------------------------------------
  v_product uuid;
  v_size    text;
  v_years   integer;
begin
  insert into public.products (slug, name, description, material, care, price, sale_price, category_id, images, is_published)
  values (v_slug, v_name, v_description, v_material, v_care, v_price, v_sale_price,
          (select id from public.categories where slug = v_category), v_images, v_publish)
  returning id into v_product;

  for v_size in select jsonb_object_keys(v_stock) loop
    -- '12–18 muaj' is the only size in months; it counts as 1 year for the SKU and has its own age group.
    v_years := case when v_size = '12–18 muaj' then 1 else split_part(v_size, ' ', 1)::integer end;
    insert into public.product_variants (product_id, size_label, age_group, stock, sku)
    values (
      v_product, v_size::public.size_label,
      case when v_size = '12–18 muaj' then '12-18m' when v_years <= 4 then '2-4v' when v_years <= 7 then '5-7v' else '8-10v' end,
      (v_stock ->> v_size)::integer,
      upper(v_slug) || '-' || case when v_size = '12–18 muaj' then '1218M' else v_years || 'V' end
    );
  end loop;

  if v_collection is not null then
    insert into public.product_collections (product_id, collection_id)
    select v_product, id from public.collections where slug = v_collection;
  end if;

  raise notice 'Added % (%), % sizes', v_name, v_slug, (select count(*) from jsonb_object_keys(v_stock));
end $$;
