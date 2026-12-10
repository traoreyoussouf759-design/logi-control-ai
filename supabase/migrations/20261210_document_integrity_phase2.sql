-- LogiControl AI — intégrité des contrôles documentaires
-- À appliquer après 20261210_document_control.sql.
-- Empêche un membre d'un espace d'associer un contrôle ou une anomalie
-- à un document appartenant à un autre espace.

drop policy if exists "Operators create document checks" on public.document_checks;
create policy "Operators create document checks"
on public.document_checks for insert to authenticated
with check (
  private.workspace_role(workspace_id) in ('owner','admin','manager','operator')
  and (checked_by is null or checked_by = auth.uid())
  and exists (
    select 1
    from public.logistics_documents d
    where d.id = document_checks.document_id
      and d.workspace_id = document_checks.workspace_id
  )
);

drop policy if exists "Managers update document checks" on public.document_checks;
create policy "Managers update document checks"
on public.document_checks for update to authenticated
using (private.workspace_role(workspace_id) in ('owner','admin','manager'))
with check (
  private.workspace_role(workspace_id) in ('owner','admin','manager')
  and exists (
    select 1
    from public.logistics_documents d
    where d.id = document_checks.document_id
      and d.workspace_id = document_checks.workspace_id
  )
);

drop policy if exists "Operators create document findings" on public.document_findings;
create policy "Operators create document findings"
on public.document_findings for insert to authenticated
with check (
  private.workspace_role(workspace_id) in ('owner','admin','manager','operator')
  and exists (
    select 1
    from public.logistics_documents d
    where d.id = document_findings.document_id
      and d.workspace_id = document_findings.workspace_id
  )
  and exists (
    select 1
    from public.document_checks c
    where c.id = document_findings.check_id
      and c.document_id = document_findings.document_id
      and c.workspace_id = document_findings.workspace_id
  )
);

drop policy if exists "Members update document findings" on public.document_findings;
create policy "Members update document findings"
on public.document_findings for update to authenticated
using (private.workspace_role(workspace_id) in ('owner','admin','manager','operator'))
with check (
  private.workspace_role(workspace_id) in ('owner','admin','manager','operator')
  and exists (
    select 1
    from public.logistics_documents d
    where d.id = document_findings.document_id
      and d.workspace_id = document_findings.workspace_id
  )
  and exists (
    select 1
    from public.document_checks c
    where c.id = document_findings.check_id
      and c.document_id = document_findings.document_id
      and c.workspace_id = document_findings.workspace_id
  )
);

-- Les rôles et fonctions utilisés ci-dessus sont définis par la migration
-- 20261210_hardening_phase1.sql dans le schéma privé.
