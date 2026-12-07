-- Fix: "permission denied for function is_admin_mfa" on public catalogue reads.
--
-- The *_admin policies are FOR ALL, so Postgres also evaluates them on SELECT for anonymous
-- visitors. 20261203120000_admin_mfa.sql revoked EXECUTE on is_admin_mfa() from anon, so every
-- anonymous read of a table with such a policy (banners, products, categories, collections, ...)
-- failed. The function only checks the caller's own JWT and profile, so for anon it simply
-- returns false. Granting EXECUTE does not give anon any extra access.
grant execute on function public.is_admin_mfa() to anon;
