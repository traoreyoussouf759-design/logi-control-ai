-- LogiControl AI — authenticated workspace creation RPC.
-- SECURITY DEFINER is narrowly scoped: caller identity is checked with auth.uid(),
-- search_path is empty, and execution is limited to authenticated users.
create or replace function public.create_workspace(workspace_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_workspace_id uuid;
  v_name text := btrim(workspace_name);
begin
  if v_user_id is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception using errcode = '42501', message = 'A non-anonymous authenticated account is required';
  end if;

  if v_name is null or char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception using errcode = '22023', message = 'Workspace name must contain 2 to 120 characters';
  end if;

  insert into public.workspaces (name)
  values (v_name)
  returning id into v_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_workspace_id, v_user_id, 'owner');

  return v_workspace_id;
end;
$function$;

revoke all on function public.create_workspace(text) from public, anon;
grant execute on function public.create_workspace(text) to authenticated;
