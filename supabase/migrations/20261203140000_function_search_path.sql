-- =============================================================================
-- Hardening: an empty search_path on every function (Supabase Security Advisor
-- "function_search_path_mutable"). With search_path = '' a security definer function can't be
-- tricked into resolving an unqualified name to an object someone else created. All bodies already
-- use public.-qualified names (built-ins live in pg_catalog, which is always searched).
-- Functions added in 20261203120000 / 20261203130000 were created with search_path = '' already.
-- =============================================================================

-- security definer
alter function public.is_admin() set search_path = '';
alter function public.handle_new_user() set search_path = '';
alter function public.place_order(jsonb, uuid, public.payment_method, text, text) set search_path = '';
alter function public.orders_after_write() set search_path = '';
alter function public.variants_low_stock() set search_path = '';
alter function public.reviews_after_insert() set search_path = '';
alter function public.reviews_before_insert() set search_path = '';
alter function public.is_admin_mfa() set search_path = '';
alter function public.handle_user_email_change() set search_path = '';

-- security invoker (also flagged by the advisor)
alter function public.set_updated_at() set search_path = '';
alter function public.orders_before_update() set search_path = '';
alter function public.set_default_address(uuid) set search_path = '';
