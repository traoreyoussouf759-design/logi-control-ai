-- LogiControl AI — atomic persistence for document comparisons.
-- The caller's JWT and RLS remain in force (SECURITY INVOKER).
-- One RPC call inserts all checks and findings in a single database transaction.

create or replace function public.save_document_comparison(
  p_workspace_id uuid,
  p_document_ids uuid[],
  p_findings jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_role text;
  v_document_count integer;
  v_document_id uuid;
  v_check_id uuid;
  v_check_ids jsonb := '{}'::jsonb;
  v_has_findings boolean;
  v_findings_count integer := 0;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;

  v_role := private.workspace_role(p_workspace_id);
  if v_role not in ('owner','admin','manager','operator') then
    raise exception using errcode = '42501', message = 'Workspace access denied';
  end if;

  if p_document_ids is null
     or cardinality(p_document_ids) < 2
     or cardinality(p_document_ids) > 20
     or (select count(distinct x) from unnest(p_document_ids) as x) <> cardinality(p_document_ids) then
    raise exception using errcode = '22023', message = 'Provide between 2 and 20 distinct document IDs';
  end if;

  if p_findings is null or jsonb_typeof(p_findings) <> 'array' then
    raise exception using errcode = '22023', message = 'Findings must be a JSON array';
  end if;

  select count(*) into v_document_count
  from public.logistics_documents d
  where d.workspace_id = p_workspace_id
    and d.id = any(p_document_ids);

  if v_document_count <> cardinality(p_document_ids) then
    raise exception using errcode = '42501', message = 'One or more documents are inaccessible';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_findings) as f(document_id uuid)
    where f.document_id is null or not (f.document_id = any(p_document_ids))
  ) then
    raise exception using errcode = '22023', message = 'A finding references a document outside this comparison';
  end if;

  foreach v_document_id in array p_document_ids loop
    select exists (
      select 1
      from jsonb_to_recordset(p_findings) as f(document_id uuid)
      where f.document_id = v_document_id
    ) into v_has_findings;

    insert into public.document_checks (
      workspace_id, document_id, check_type, status, engine_version,
      summary, checked_by, completed_at
    )
    values (
      p_workspace_id,
      v_document_id,
      'cross_document_comparison',
      case when v_has_findings then 'needs_human_review' else 'completed' end,
      'rules-0.2.0',
      case when v_has_findings
        then 'Écarts potentiels détectés sur des champs comparables. Revue humaine requise.'
        else 'Aucun écart détecté parmi les champs comparables renseignés.'
      end,
      v_user_id,
      now()
    )
    returning id into v_check_id;

    v_check_ids := v_check_ids || jsonb_build_object(v_document_id::text, v_check_id::text);
  end loop;

  insert into public.document_findings (
    workspace_id, check_id, document_id, finding_code, severity, status,
    field_name, observed_value, expected_value, evidence, explanation,
    recommendation, confidence
  )
  select
    p_workspace_id,
    (v_check_ids ->> f.document_id::text)::uuid,
    f.document_id,
    f.finding_code,
    f.severity,
    coalesce(f.status, 'open'),
    f.field_name,
    f.observed_value,
    f.expected_value,
    f.evidence,
    f.explanation,
    f.recommendation,
    f.confidence
  from jsonb_to_recordset(p_findings) as f(
    document_id uuid,
    finding_code text,
    severity text,
    status text,
    field_name text,
    observed_value text,
    expected_value text,
    evidence text,
    explanation text,
    recommendation text,
    confidence numeric
  );

  get diagnostics v_findings_count = row_count;

  return jsonb_build_object(
    'documents_checked', v_document_count,
    'findings_created', v_findings_count,
    'results', (
      select jsonb_agg(jsonb_build_object(
        'document_id', key,
        'check_id', value
      ) order by key)
      from jsonb_each_text(v_check_ids)
    )
  );
end;
$function$;

revoke all on function public.save_document_comparison(uuid, uuid[], jsonb) from public, anon;
grant execute on function public.save_document_comparison(uuid, uuid[], jsonb) to authenticated;
