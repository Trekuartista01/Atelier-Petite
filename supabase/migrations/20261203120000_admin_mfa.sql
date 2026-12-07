-- =============================================================================
-- Admin MFA at the database level.
--
-- is_admin_mfa() = is_admin() AND the request's JWT was issued after a second factor (aal2).
-- Every admin WRITE policy now uses it, so an admin session that skipped MFA (aal1) cannot
-- change anything even by calling Supabase directly. Admin READ policies keep is_admin().
-- The app checks the same thing on the server (requireAdmin() in lib/auth/server.ts).
-- =============================================================================

create or replace function public.is_admin_mfa() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

revoke execute on function public.is_admin_mfa() from public, anon;
grant execute on function public.is_admin_mfa() to authenticated;

-- Profiles: own row as before; editing someone else's row needs an admin with MFA.
drop policy profiles_update on public.profiles;
create policy profiles_update on public.profiles for update
  using (id = auth.uid() or public.is_admin_mfa())
  with check (id = auth.uid() or public.is_admin_mfa());

-- Catalogue and settings. "for all" policies also cover select, but each table keeps its
-- public read policy, so reads are unchanged.
drop policy settings_admin on public.settings;
create policy settings_admin on public.settings for update using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy categories_admin on public.categories;
create policy categories_admin on public.categories for all using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy collections_admin on public.collections;
create policy collections_admin on public.collections for all using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy products_admin on public.products;
create policy products_admin on public.products for all using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy product_collections_admin on public.product_collections;
create policy product_collections_admin on public.product_collections for all using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy variants_admin on public.product_variants;
create policy variants_admin on public.product_variants for all using (public.is_admin_mfa()) with check (public.is_admin_mfa());

-- Orders and reviews.
drop policy orders_admin_update on public.orders;
create policy orders_admin_update on public.orders for update using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy reviews_admin on public.reviews;
create policy reviews_admin on public.reviews for update using (public.is_admin_mfa()) with check (public.is_admin_mfa());

drop policy reviews_admin_delete on public.reviews;
create policy reviews_admin_delete on public.reviews for delete using (public.is_admin_mfa());

-- Admin notifications (read + mark as read): admins with MFA only.
drop policy notifications_admin on public.admin_notifications;
create policy notifications_admin on public.admin_notifications for all using (public.is_admin_mfa()) with check (public.is_admin_mfa());

-- Product photos.
drop policy product_images_admin_insert on storage.objects;
create policy product_images_admin_insert on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin_mfa());
drop policy product_images_admin_update on storage.objects;
create policy product_images_admin_update on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin_mfa());
drop policy product_images_admin_delete on storage.objects;
create policy product_images_admin_delete on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin_mfa());

-- A review inserted by an admin keeps its status/reply only with MFA (the trigger is the write check here).
create or replace function public.reviews_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_profile public.profiles;
begin
  select * into v_profile from public.profiles where id = new.user_id;
  new.author_name := trim(v_profile.first_name || ' ' || coalesce(left(nullif(v_profile.last_name, ''), 1) || '.', ''));
  new.verified_purchase := exists (
    select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
    where o.user_id = new.user_id and oi.product_id = new.product_id and o.status <> 'e_anuluar'
  );
  if not public.is_admin_mfa() then
    new.status := 'ne_pritje';
    new.reply := null;
  end if;
  return new;
end $$;
