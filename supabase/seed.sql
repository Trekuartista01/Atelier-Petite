-- Base data every environment needs. Products, collections and photos are added from the admin CMS.

insert into public.settings (shipping_fee, currency, countries, apple_pay_enabled)
values (300, 'EUR', array['XK'], false)   -- TODO(client): fee from Express agreement
on conflict (id) do nothing;

insert into public.categories (slug, name, sort_order) values
  ('fustane',  'Fustane',  1),
  ('funde',    'Funde',    2),
  ('bluza',    'Bluza',    3),
  ('komplete', 'Komplete', 4)
on conflict (slug) do nothing;
