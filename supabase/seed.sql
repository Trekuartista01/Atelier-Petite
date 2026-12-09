-- ===========================================================================
-- Starting data for a new Atelier Petite project. Run once, after every migration.
-- Safe to run again: existing rows are left as they are (nothing is overwritten).
-- No products: Zana adds them from her admin.
-- ===========================================================================

-- The single settings row. The storefront reads it for the fee and payment options, and
-- place_order() refuses every order (settings_missing) until it exists.
-- Shipping fee 300 = 3,00 € (amounts are in cents); free from 5000 = 50,00 €.
insert into public.settings (id, shipping_fee, free_shipping_threshold, currency, countries, card_payments_enabled, apple_pay_enabled)
values (true, 300, 5000, 'EUR', array['XK'], false, false)
on conflict (id) do nothing;

-- Categories for girls 2–10 (the slugs are used in shop links: /modelet?kategoria=fustane).
insert into public.categories (slug, name, sort_order) values
  ('fustane',  'Fustane',  1),
  ('funde',    'Funde',    2),
  ('bluza',    'Bluza',    3),
  ('komplete', 'Komplete', 4)
on conflict (slug) do nothing;

-- Product photos bucket (public read). The init migration creates it too; repeated here so a
-- project set up by hand still has it.
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;
