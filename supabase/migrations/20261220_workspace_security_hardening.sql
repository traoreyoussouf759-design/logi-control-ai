-- LogiControl AI: tenant isolation and document storage hardening
-- Validated in LogiControl-Test before applying to LogiControl AI.
-- Run once after the Phase 1 / document integrity migrations.

begin;

-- Restrict document-related policies to authenticated sessions.
alter policy "Members read document checks" on public.document_checks to authenticated;
alter policy "Members read document findings" on public.document_findings to authenticated;
alter policy "Managers delete document relations" on public.document_relations to authenticated;
alter policy "Members read document relations" on public.document_relations to authenticated;
alter policy "Operators create document relations" on public.document_relations to authenticated;
alter policy "Managers delete logistics documents" on public.logistics_documents to authenticated;
alter policy "Managers update logistics documents" on public.logistics_documents to authenticated;
alter policy "Members read logistics documents" on public.logistics_documents to authenticated;
alter policy "Operators add logistics documents" on public.logistics_documents to authenticated;

-- A row must never be reassigned to another tenant after creation.
create or replace function private.prevent_workspace_reassignment()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if (pg_catalog.to_jsonb(new)->>'workspace_id')
     is distinct from
     (pg_catalog.to_jsonb(old)->>'workspace_id') then
    raise exception using
      errcode = '42501',
      message = 'workspace_id cannot be changed after record creation';
  end if;
  return new;
end;
$function$;

revoke all on function private.prevent_workspace_reassignment() from public, anon, authenticated;

drop trigger if exists prevent_workspace_reassignment on public.operations;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.operations
for each row execute function private.prevent_workspace_reassignment();

drop trigger if exists prevent_workspace_reassignment on public.invoices;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.invoices
for each row execute function private.prevent_workspace_reassignment();

drop trigger if exists prevent_workspace_reassignment on public.vehicles;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.vehicles
for each row execute function private.prevent_workspace_reassignment();

drop trigger if exists prevent_workspace_reassignment on public.drivers;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.drivers
for each row execute function private.prevent_workspace_reassignment();

drop trigger if exists prevent_workspace_reassignment on public.logistics_documents;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.logistics_documents
for each row execute function private.prevent_workspace_reassignment();

drop trigger if exists prevent_workspace_reassignment on public.document_checks;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.document_checks
for each row execute function private.prevent_workspace_reassignment();

drop trigger if exists prevent_workspace_reassignment on public.document_findings;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.document_findings
for each row execute function private.prevent_workspace_reassignment();

drop trigger if exists prevent_workspace_reassignment on public.document_relations;
create trigger prevent_workspace_reassignment
before update of workspace_id on public.document_relations
for each row execute function private.prevent_workspace_reassignment();

-- Keep invoice uploads private and apply the same 20 MiB format restrictions.
update storage.buckets
set file_size_limit = 20971520,
    allowed_mime_types = array[
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'text/csv',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ]
where name = 'logi-invoices';

-- Do not expose the automatic-RLS event-trigger function as a callable API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

commit;
