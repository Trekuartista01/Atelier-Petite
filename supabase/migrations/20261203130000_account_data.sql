-- =============================================================================
-- Account data (profile email, default address).
-- =============================================================================

-- profiles.email follows auth.users.email, which only changes once the user has confirmed an
-- email change (with "secure email change", in both inboxes).
create or replace function public.handle_user_email_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Makes one of the caller's addresses the default, in one transaction (the partial unique index
-- addresses_one_default allows a single default per user). security invoker: RLS still applies.
create or replace function public.set_default_address(p_address_id uuid) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from public.addresses where id = p_address_id and user_id = auth.uid()) then
    raise exception 'address_not_found' using errcode = 'P0002';
  end if;
  update public.addresses set is_default = false where user_id = auth.uid() and is_default and id <> p_address_id;
  update public.addresses set is_default = true where id = p_address_id and user_id = auth.uid();
end $$;

revoke execute on function public.set_default_address(uuid) from public, anon;
grant execute on function public.set_default_address(uuid) to authenticated;
