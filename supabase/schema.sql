-- LogiControl AI — socle multi-entreprise
-- À exécuter dans Supabase SQL Editor après création d'un projet.
-- Chaque enregistrement métier appartient obligatoirement à un espace (workspace).

create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'operator'
    check (role in ('owner', 'admin', 'manager', 'operator', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table if not exists public.operations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  truck text not null,
  loading_date date not null,
  delivery_date date,
  origin text,
  destination text,
  client text,
  control_status text not null default 'À vérifier'
    check (control_status in ('Doublon', 'À vérifier', 'Correct')),
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (delivery_date is null or delivery_date >= loading_date)
);

create index if not exists operations_workspace_date_idx
  on public.operations (workspace_id, loading_date);
create index if not exists operations_workspace_truck_date_idx
  on public.operations (workspace_id, upper(truck), loading_date);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  supplier text,
  invoice_number text,
  invoice_date date,
  currency text not null default 'XOF',
  total_amount numeric(14,2),
  review_status text not null default 'À vérifier'
    check (review_status in ('À vérifier', 'Validée', 'Rejetée')),
  file_path text,
  extracted_data jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists invoices_workspace_date_idx
  on public.invoices (workspace_id, invoice_date);

-- Fonction sécurisée : vérifie l'appartenance sans exposer les membres d'autres espaces.
create or replace function public.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.workspace_role(target_workspace uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select wm.role
  from public.workspace_members wm
  where wm.workspace_id = target_workspace
    and wm.user_id = auth.uid()
  limit 1;
$$;

-- Création d'un espace et attribution automatique du rôle propriétaire.
create or replace function public.create_workspace(workspace_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_workspace_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Vous devez être connecté pour créer un espace.';
  end if;

  if workspace_name is null or length(trim(workspace_name)) < 2
     or length(trim(workspace_name)) > 120 then
    raise exception 'Le nom de l’espace doit contenir entre 2 et 120 caractères.';
  end if;

  insert into public.workspaces (name)
  values (trim(workspace_name))
  returning id into new_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, auth.uid(), 'owner');

  return new_workspace_id;
end;
$$;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.operations enable row level security;
alter table public.invoices enable row level security;

drop policy if exists "Members can read their workspaces" on public.workspaces;
create policy "Members can read their workspaces"
on public.workspaces for select
using (public.is_workspace_member(id));

drop policy if exists "Owners and admins can update workspaces" on public.workspaces;
create policy "Owners and admins can update workspaces"
on public.workspaces for update
using (public.workspace_role(id) in ('owner', 'admin'))
with check (public.workspace_role(id) in ('owner', 'admin'));

drop policy if exists "Members can read workspace memberships" on public.workspace_members;
create policy "Members can read workspace memberships"
on public.workspace_members for select
using (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can read operations" on public.operations;
create policy "Workspace members can read operations"
on public.operations for select
using (public.is_workspace_member(workspace_id));

drop policy if exists "Authorized members can add operations" on public.operations;
create policy "Authorized members can add operations"
on public.operations for insert
with check (
  public.workspace_role(workspace_id) in ('owner', 'admin', 'manager', 'operator')
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "Authorized members can update operations" on public.operations;
create policy "Authorized members can update operations"
on public.operations for update
using (public.workspace_role(workspace_id) in ('owner', 'admin', 'manager', 'operator'))
with check (public.workspace_role(workspace_id) in ('owner', 'admin', 'manager', 'operator'));

drop policy if exists "Authorized members can delete operations" on public.operations;
create policy "Authorized members can delete operations"
on public.operations for delete
using (public.workspace_role(workspace_id) in ('owner', 'admin', 'manager'));

drop policy if exists "Workspace members can read invoices" on public.invoices;
create policy "Workspace members can read invoices"
on public.invoices for select
using (public.is_workspace_member(workspace_id));

drop policy if exists "Authorized members can add invoices" on public.invoices;
create policy "Authorized members can add invoices"
on public.invoices for insert
with check (
  public.workspace_role(workspace_id) in ('owner', 'admin', 'manager', 'operator')
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "Authorized members can update invoices" on public.invoices;
create policy "Authorized members can update invoices"
on public.invoices for update
using (public.workspace_role(workspace_id) in ('owner', 'admin', 'manager', 'operator'))
with check (public.workspace_role(workspace_id) in ('owner', 'admin', 'manager', 'operator'));

drop policy if exists "Authorized members can delete invoices" on public.invoices;
create policy "Authorized members can delete invoices"
on public.invoices for delete
using (public.workspace_role(workspace_id) in ('owner', 'admin', 'manager'));

-- Important : les politiques de stockage des fichiers de factures seront ajoutées
-- lors de la configuration du bucket privé Supabase Storage.
