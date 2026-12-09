-- ===========================================================================
-- Collection names: "Festive Collection" (the-winter-edit) and "Basic Vintage Collection" (petite-collection).
-- Slugs stay the same, so existing links and product assignments keep working.
-- ===========================================================================

update public.collections set name = 'Festive', name_accent = 'Collection' where slug = 'the-winter-edit';
update public.collections set name = 'Basic Vintage', name_accent = 'Collection' where slug = 'petite-collection';
