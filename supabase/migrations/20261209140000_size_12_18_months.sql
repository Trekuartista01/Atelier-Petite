-- ===========================================================================
-- New size: '12–18 muaj' (12–18 months), before '2 vjeç'. Its age group is '12-18m'.
-- Widens the size_label domain and the product_variants.age_group check; existing rows are untouched.
-- ===========================================================================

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
  check (value in ('12–18 muaj','2 vjeç','3 vjeç','4 vjeç','5 vjeç','6 vjeç','7 vjeç','8 vjeç','9 vjeç','10 vjeç'));

alter table public.product_variants add constraint product_variants_age_group_check
  check (age_group in ('12-18m', '2-4v', '5-7v', '8-10v'));
