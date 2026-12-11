-- LogiControl AI — contrôle documentaire multi-format
-- Migration additive : ne supprime aucune donnée existante.
-- À appliquer après supabase/schema.sql et la migration de durcissement Phase 1.

create table if not exists public.logistics_documents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  document_type text not null default 'unknown'
    check (document_type in (
      'commercial_invoice','transport_invoice','bill_of_lading','sea_waybill',
      'packing_list','delivery_note','proof_of_delivery','road_waybill','cmr',
      'customs_declaration','transit_document','certificate_of_origin',
      'purchase_order','booking_confirmation','cargo_manifest',
      'loading_order','unloading_report','warehouse_receipt','warehouse_issue',
      'stock_report','payment_receipt','expense_receipt','vehicle_registration',
      'vehicle_insurance','technical_inspection','driver_license','permit',
      'contract','other','unknown'
    )),
  original_filename text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 20971520),
  storage_path text not null unique,
  document_number text,
  document_date date,
  issuer text,
  recipient text,
  shipment_reference text,
  transport_reference text,
  currency char(3),
  declared_total numeric(16,2),
  extracted_fields jsonb not null default '{}'::jsonb,
  extraction_status text not null default 'pending'
    check (extraction_status in ('pending','processing','completed','failed','needs_review')),
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists logistics_documents_workspace_created_idx
  on public.logistics_documents(workspace_id, created_at desc);
create index if not exists logistics_documents_workspace_number_idx
  on public.logistics_documents(workspace_id, document_number);
create index if not exists logistics_documents_workspace_shipment_idx
  on public.logistics_documents(workspace_id, shipment_reference);

create table if not exists public.document_checks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  document_id uuid not null references public.logistics_documents(id) on delete cascade,
  check_type text not null default 'document_review'
    check (check_type in ('document_review','duplicate_detection','cross_document_comparison','expiry_check','custom_rule')),
  status text not null default 'pending'
    check (status in ('pending','running','completed','failed','needs_human_review')),
  engine_version text,
  summary text,
  confidence numeric(5,4) check (confidence is null or confidence between 0 and 1),
  checked_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists document_checks_workspace_document_idx
  on public.document_checks(workspace_id, document_id, created_at desc);

create table if not exists public.document_findings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  check_id uuid not null references public.document_checks(id) on delete cascade,
  document_id uuid not null references public.logistics_documents(id) on delete cascade,
  finding_code text not null,
  severity text not null default 'warning'
    check (severity in ('info','warning','high','critical')),
  status text not null default 'open'
    check (status in ('open','confirmed','dismissed','corrected')),
  field_name text,
  observed_value text,
  expected_value text,
  page_number integer check (page_number is null or page_number > 0),
  evidence text,
  explanation text not null,
  recommendation text,
  confidence numeric(5,4) check (confidence is null or confidence between 0 and 1),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists document_findings_workspace_status_idx
  on public.document_findings(workspace_id, status, severity);

create table if not exists public.document_relations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  source_document_id uuid not null references public.logistics_documents(id) on delete cascade,
  related_document_id uuid not null references public.logistics_documents(id) on delete cascade,
  relation_type text not null default 'same_shipment'
    check (relation_type in ('same_shipment','invoice_for','supports','supersedes','other')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (source_document_id <> related_document_id),
  unique (workspace_id, source_document_id, related_document_id, relation_type)
);

create index if not exists document_relations_workspace_idx
  on public.document_relations(workspace_id, source_document_id);

alter table public.logistics_documents enable row level security;
alter table public.document_checks enable row level security;
alter table public.document_findings enable row level security;
alter table public.document_relations enable row level security;

-- Droits SQL explicites : les politiques RLS restent le contrôle d'accès ligne par ligne.
revoke all on public.logistics_documents, public.document_checks,
  public.document_findings, public.document_relations from anon, authenticated;
grant select, insert, update, delete on public.logistics_documents,
  public.document_checks, public.document_findings, public.document_relations to authenticated;

drop policy if exists "Members read logistics documents" on public.logistics_documents;
create policy "Members read logistics documents"
on public.logistics_documents for select
using (private.is_workspace_member(workspace_id));

drop policy if exists "Operators add logistics documents" on public.logistics_documents;
create policy "Operators add logistics documents"
on public.logistics_documents for insert
with check (
  private.workspace_role(workspace_id) in ('owner','admin','manager','operator')
  and (uploaded_by is null or uploaded_by = auth.uid())
);

drop policy if exists "Managers update logistics documents" on public.logistics_documents;
create policy "Managers update logistics documents"
on public.logistics_documents for update
using (private.workspace_role(workspace_id) in ('owner','admin','manager'))
with check (private.workspace_role(workspace_id) in ('owner','admin','manager'));

drop policy if exists "Managers delete logistics documents" on public.logistics_documents;
create policy "Managers delete logistics documents"
on public.logistics_documents for delete
using (private.workspace_role(workspace_id) in ('owner','admin','manager'));

drop policy if exists "Members read document checks" on public.document_checks;
create policy "Members read document checks"
on public.document_checks for select
using (private.is_workspace_member(workspace_id));

drop policy if exists "Operators create document checks" on public.document_checks;
create policy "Operators create document checks"
on public.document_checks for insert
with check (
  private.workspace_role(workspace_id) in ('owner','admin','manager','operator')
  and (checked_by is null or checked_by = auth.uid())
);

drop policy if exists "Managers update document checks" on public.document_checks;
create policy "Managers update document checks"
on public.document_checks for update
using (private.workspace_role(workspace_id) in ('owner','admin','manager'))
with check (private.workspace_role(workspace_id) in ('owner','admin','manager'));

drop policy if exists "Members read document findings" on public.document_findings;
create policy "Members read document findings"
on public.document_findings for select
using (private.is_workspace_member(workspace_id));

drop policy if exists "Operators create document findings" on public.document_findings;
create policy "Operators create document findings"
on public.document_findings for insert
with check (private.workspace_role(workspace_id) in ('owner','admin','manager','operator'));

drop policy if exists "Members update document findings" on public.document_findings;
create policy "Members update document findings"
on public.document_findings for update
using (private.workspace_role(workspace_id) in ('owner','admin','manager','operator'))
with check (private.workspace_role(workspace_id) in ('owner','admin','manager','operator'));

drop policy if exists "Members read document relations" on public.document_relations;
create policy "Members read document relations"
on public.document_relations for select
using (private.is_workspace_member(workspace_id));

drop policy if exists "Operators create document relations" on public.document_relations;
create policy "Operators create document relations"
on public.document_relations for insert
with check (
  private.workspace_role(workspace_id) in ('owner','admin','manager','operator')
  and exists (
    select 1 from public.logistics_documents d
    where d.id = source_document_id and d.workspace_id = document_relations.workspace_id
  )
  and exists (
    select 1 from public.logistics_documents d
    where d.id = related_document_id and d.workspace_id = document_relations.workspace_id
  )
);

drop policy if exists "Managers delete document relations" on public.document_relations;
create policy "Managers delete document relations"
on public.document_relations for delete
using (private.workspace_role(workspace_id) in ('owner','admin','manager'));

-- Bucket privé. Les chemins suivent : <workspace_uuid>/<document_uuid>/<filename>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'logistics-documents',
  'logistics-documents',
  false,
  20971520,
  array['application/pdf','image/jpeg','image/png','image/webp','text/csv',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Workspace members read document files" on storage.objects;
create policy "Workspace members read document files"
on storage.objects for select to authenticated
using (
  bucket_id = 'logistics-documents'
  and private.is_workspace_member((storage.foldername(name))[1]::uuid)
);

drop policy if exists "Workspace operators upload document files" on storage.objects;
create policy "Workspace operators upload document files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'logistics-documents'
  and private.workspace_role((storage.foldername(name))[1]::uuid)
      in ('owner','admin','manager','operator')
);

drop policy if exists "Workspace managers update document files" on storage.objects;
create policy "Workspace managers update document files"
on storage.objects for update to authenticated
using (
  bucket_id = 'logistics-documents'
  and private.workspace_role((storage.foldername(name))[1]::uuid)
      in ('owner','admin','manager')
)
with check (
  bucket_id = 'logistics-documents'
  and private.workspace_role((storage.foldername(name))[1]::uuid)
      in ('owner','admin','manager')
);

drop policy if exists "Workspace managers delete document files" on storage.objects;
create policy "Workspace managers delete document files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'logistics-documents'
  and private.workspace_role((storage.foldername(name))[1]::uuid)
      in ('owner','admin','manager')
);

-- Important : l'extraction OCR/IA et les contrôles automatiques doivent être exécutés
-- côté serveur (Edge Function), jamais avec une clé secrète dans le navigateur.
-- Les résultats restent « à vérifier » jusqu'à validation humaine.
