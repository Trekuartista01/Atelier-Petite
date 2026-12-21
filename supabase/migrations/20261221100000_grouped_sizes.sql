-- ===========================================================================
-- Supplier size chart: allows '3–4', '4–5', '6–7', '8–9', '9–10' and '11–12 vjeç', and the age group '11-12v'.
-- Same result as Zana's supabase/proposals/20261218_grouped_sizes.sql: run ONE of the two, not both.
-- The older sizes stay allowed and existing rows are untouched.
-- ===========================================================================

begin;

do $$
declare c record;
begin
  -- Drop the domain's current check, whatever Postgres named it.
  for c in select conname from pg_constraint where contypid = 'public.size_label'::regtype and contype = 'c' loop
    execute format('alter domain public.size_label drop constraint %I', c.conname);
  end loop;
  -- Same for the age_group check on product_variants.
  for c in select conname from pg_constraint
           where conrelid = 'public.product_variants'::regclass and contype = 'c'
             and pg_get_constraintdef(oid) like '%age_group%' loop
    execute format('alter table public.product_variants drop constraint %I', c.conname);
  end loop;
end $$;

alter domain public.size_label add constraint size_label_check
  check (value in (
    '12–18 muaj','2 vjeç','3 vjeç','4 vjeç','5 vjeç','6 vjeç','7 vjeç','8 vjeç','9 vjeç','10 vjeç',
    '3–4 vjeç','4–5 vjeç','6–7 vjeç','8–9 vjeç','9–10 vjeç','11–12 vjeç'
  ));

alter table public.product_variants add constraint product_variants_age_group_check
  check (age_group in ('12-18m', '2-4v', '5-7v', '8-10v', '11-12v'));

commit;
