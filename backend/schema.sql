-- Account credentials are provisioned separately through Supabase Auth.
create table public.smw_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true
);
alter table public.smw_members enable row level security;
revoke all on public.smw_members from anon, authenticated;
grant select on public.smw_members to authenticated;
create policy smw_member_self on public.smw_members for select to authenticated
  using (user_id = (select auth.uid()) and enabled);

create table public.smw_items (
  user_id uuid not null references public.smw_members(user_id) on delete cascade,
  id uuid not null,
  data jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint smw_item_shape check (
    jsonb_typeof(data) = 'object' and data->>'id' = id::text
    and jsonb_typeof(data->'title') = 'string'
    and octet_length(data::text) <= 524288
    and data->>'kind' in ('calendar','copies','videos','photos','ideas','goals','scheduled','checklist','notices','tasks','drives')
  )
);
alter table public.smw_items enable row level security;
revoke all on public.smw_items from anon, authenticated;
grant select, insert, update, delete on public.smw_items to authenticated;
create policy smw_read on public.smw_items for select to authenticated using (
  user_id = (select auth.uid()) and exists(select 1 from public.smw_members where user_id = (select auth.uid()) and enabled)
);
create policy smw_insert on public.smw_items for insert to authenticated with check (
  user_id = (select auth.uid()) and exists(select 1 from public.smw_members where user_id = (select auth.uid()) and enabled)
);
create policy smw_update on public.smw_items for update to authenticated using (
  user_id = (select auth.uid()) and exists(select 1 from public.smw_members where user_id = (select auth.uid()) and enabled)
) with check (
  user_id = (select auth.uid()) and exists(select 1 from public.smw_members where user_id = (select auth.uid()) and enabled)
);
create policy smw_delete on public.smw_items for delete to authenticated using (
  user_id = (select auth.uid()) and exists(select 1 from public.smw_members where user_id = (select auth.uid()) and enabled)
);

-- Version checks avoid overwriting an edit made by another device.
create function public.smw_apply_changes(changes jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  entry jsonb;
  changed integer;
  owner_id uuid := auth.uid();
begin
  if owner_id is null or not exists(select 1 from public.smw_members where user_id = owner_id and enabled) then
    raise exception 'SMW_UNAUTHORIZED' using errcode = '42501';
  end if;
  if jsonb_typeof(changes) <> 'array' or jsonb_array_length(changes) > 2000 then
    raise exception 'SMW_INVALID_CHANGES' using errcode = '22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner_id::text, 0));
  for entry in select value from jsonb_array_elements(changes) order by value->>'id' loop
    if entry->>'op' = 'delete' then
      delete from public.smw_items where user_id=owner_id and id=(entry->>'id')::uuid and version=(entry->>'expected')::bigint;
    elsif entry->>'op' = 'put' then
      if (entry->>'expected')::bigint = 0 then
        insert into public.smw_items(user_id,id,data) values(owner_id,(entry->>'id')::uuid,entry->'data') on conflict do nothing;
      else
        update public.smw_items set data=entry->'data',version=version+1,updated_at=now()
        where user_id=owner_id and id=(entry->>'id')::uuid and version=(entry->>'expected')::bigint;
      end if;
    else
      raise exception 'SMW_INVALID_OPERATION' using errcode = '22023';
    end if;
    get diagnostics changed = row_count;
    if changed <> 1 then raise exception 'SMW_CONFLICT' using errcode = '40001'; end if;
  end loop;
end;
$$;
revoke all on function public.smw_apply_changes(jsonb) from public, anon;
grant execute on function public.smw_apply_changes(jsonb) to authenticated;

-- Private bucket: no publicly readable URLs, including with a known filename.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('smw-files','smw-files',false,52428800,array['image/*','video/*']);
create policy smw_file_read on storage.objects for select to authenticated using (
  bucket_id='smw-files' and (storage.foldername(name))[1]=(select auth.uid())::text
  and exists(select 1 from public.smw_members where user_id=(select auth.uid()) and enabled)
);
create policy smw_file_insert on storage.objects for insert to authenticated with check (
  bucket_id='smw-files' and (storage.foldername(name))[1]=(select auth.uid())::text
  and exists(select 1 from public.smw_members where user_id=(select auth.uid()) and enabled)
);
create policy smw_file_delete on storage.objects for delete to authenticated using (
  bucket_id='smw-files' and (storage.foldername(name))[1]=(select auth.uid())::text
  and exists(select 1 from public.smw_members where user_id=(select auth.uid()) and enabled)
);
