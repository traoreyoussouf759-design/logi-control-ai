-- LogiControl AI — hardening phase 1
-- Apply only after the initial schema.sql. Review and test in a staging project first.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace
      and wm.user_id = (select auth.uid())
  );
$$;

create or replace function private.workspace_role(target_workspace uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select wm.role
  from public.workspace_members wm
  where wm.workspace_id = target_workspace
    and wm.user_id = (select auth.uid())
  limit 1;
$$;

create or replace function private.create_workspace(workspace_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_workspace_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  if workspace_name is null or pg_catalog.length(pg_catalog.btrim(workspace_name)) not between 2 and 120 then
    raise exception 'Workspace name must contain 2 to 120 characters';
  end if;
  insert into public.workspaces (name)
  values (pg_catalog.btrim(workspace_name))
  returning id into new_workspace_id;
  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, (select auth.uid()), 'owner');
  return new_workspace_id;
end;
$$;

revoke all on function private.is_workspace_member(uuid) from public, anon;
revoke all on function private.workspace_role(uuid) from public, anon;
revoke all on function private.create_workspace(text) from public, anon;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.workspace_role(uuid) to authenticated;
grant execute on function private.create_workspace(text) to authenticated;

-- Remove the earlier helpers from the exposed schema after the new private helpers exist.
drop policy if exists "Members can read their workspaces" on public.workspaces;
drop policy if exists "Owners and admins can update workspaces" on public.workspaces;
drop policy if exists "Members can read workspace memberships" on public.workspace_members;
drop policy if exists "Workspace members can read operations" on public.operations;
drop policy if exists "Authorized members can add operations" on public.operations;
drop policy if exists "Authorized members can update operations" on public.operations;
drop policy if exists "Authorized members can delete operations" on public.operations;
drop policy if exists "Workspace members can read invoices" on public.invoices;
drop policy if exists "Authorized members can add invoices" on public.invoices;
drop policy if exists "Authorized members can update invoices" on public.invoices;
drop policy if exists "Authorized members can delete invoices" on public.invoices;

create policy "workspace_members_select" on public.workspaces
for select to authenticated
using ((select private.is_workspace_member(id)));

create policy "workspace_admin_update" on public.workspaces
for update to authenticated
using ((select private.workspace_role(id)) in ('owner','admin'))
with check ((select private.workspace_role(id)) in ('owner','admin'));

create policy "memberships_select" on public.workspace_members
for select to authenticated
using ((select private.is_workspace_member(workspace_id)));

create policy "operations_select" on public.operations
for select to authenticated
using ((select private.is_workspace_member(workspace_id)));

create policy "operations_insert" on public.operations
for insert to authenticated
with check (
  (select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator')
  and (created_by is null or created_by = (select auth.uid()))
);

create policy "operations_update" on public.operations
for update to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'))
with check (
  (select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator')
  and (created_by is null or created_by = (select auth.uid()))
);

create policy "operations_delete" on public.operations
for delete to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager'));

create policy "invoices_select" on public.invoices
for select to authenticated
using ((select private.is_workspace_member(workspace_id)));

create policy "invoices_insert" on public.invoices
for insert to authenticated
with check (
  (select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator')
  and (created_by is null or created_by = (select auth.uid()))
);

create policy "invoices_update" on public.invoices
for update to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'))
with check (
  (select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator')
  and (created_by is null or created_by = (select auth.uid()))
);

create policy "invoices_delete" on public.invoices
for delete to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager'));

revoke all on public.workspaces, public.workspace_members, public.operations, public.invoices from anon, authenticated;
grant select, update on public.workspaces to authenticated;
grant select on public.workspace_members to authenticated;
grant select, insert, update, delete on public.operations, public.invoices to authenticated;

-- Additional operational modules. Sensitive billing credentials must remain server-side.
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  registration text not null,
  make text,
  model text,
  vehicle_type text,
  status text not null default 'available' check (status in ('available','assigned','maintenance','inactive')),
  notes text,
  created_at timestamptz not null default now(),
  unique (workspace_id, registration)
);

create table if not exists public.drivers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  full_name text not null,
  phone text,
  licence_number text,
  licence_expiry date,
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists vehicles_workspace_idx on public.vehicles(workspace_id);
create index if not exists drivers_workspace_idx on public.drivers(workspace_id);
create index if not exists audit_events_workspace_created_idx on public.audit_events(workspace_id, created_at desc);

alter table public.vehicles enable row level security;
alter table public.drivers enable row level security;
alter table public.audit_events enable row level security;
revoke all on public.vehicles, public.drivers, public.audit_events from anon, authenticated;
grant select, insert, update, delete on public.vehicles, public.drivers to authenticated;
grant select on public.audit_events to authenticated;
grant usage, select on sequence public.audit_events_id_seq to authenticated;

create policy "vehicles_read" on public.vehicles for select to authenticated
using ((select private.is_workspace_member(workspace_id)));
create policy "vehicles_insert" on public.vehicles for insert to authenticated
with check ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'));
create policy "vehicles_update" on public.vehicles for update to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'))
with check ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'));
create policy "vehicles_delete" on public.vehicles for delete to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager'));

create policy "drivers_read" on public.drivers for select to authenticated
using ((select private.is_workspace_member(workspace_id)));
create policy "drivers_insert" on public.drivers for insert to authenticated
with check ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'));
create policy "drivers_update" on public.drivers for update to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'))
with check ((select private.workspace_role(workspace_id)) in ('owner','admin','manager','operator'));
create policy "drivers_delete" on public.drivers for delete to authenticated
using ((select private.workspace_role(workspace_id)) in ('owner','admin','manager'));

create policy "audit_read" on public.audit_events for select to authenticated
using ((select private.is_workspace_member(workspace_id)));

-- Private invoice storage. Object names must begin with the workspace UUID: <workspace_id>/<filename>.
insert into storage.buckets (id, name, public)
values ('logi-invoices', 'logi-invoices', false)
on conflict (id) do update set public = false;

drop policy if exists "workspace_invoice_upload" on storage.objects;
drop policy if exists "workspace_invoice_read" on storage.objects;
drop policy if exists "workspace_invoice_delete" on storage.objects;

create policy "workspace_invoice_upload" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'logi-invoices'
  and (select private.workspace_role(((storage.foldername(name))[1])::uuid)) in ('owner','admin','manager','operator')
);

create policy "workspace_invoice_read" on storage.objects
for select to authenticated
using (
  bucket_id = 'logi-invoices'
  and (select private.is_workspace_member(((storage.foldername(name))[1])::uuid))
);

create policy "workspace_invoice_delete" on storage.objects
for delete to authenticated
using (
  bucket_id = 'logi-invoices'
  and (select private.workspace_role(((storage.foldername(name))[1])::uuid)) in ('owner','admin','manager')
);

-- Remove legacy exposed SECURITY DEFINER helpers; policies now use private schema.
drop function if exists public.is_workspace_member(uuid);
drop function if exists public.workspace_role(uuid);
drop function if exists public.create_workspace(text);
