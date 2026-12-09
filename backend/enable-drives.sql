-- Adds bookmarks to the existing private account store. RLS and permissions stay unchanged.
alter table public.smw_items drop constraint smw_item_shape;
alter table public.smw_items add constraint smw_item_shape check (
  jsonb_typeof(data) = 'object' and data->>'id' = id::text
  and jsonb_typeof(data->'title') = 'string'
  and octet_length(data::text) <= 524288
  and data->>'kind' in ('calendar','copies','videos','photos','ideas','goals','scheduled','checklist','notices','tasks','drives')
);
