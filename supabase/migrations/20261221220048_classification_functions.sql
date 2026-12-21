-- T3-07 · Funciones de sistema de clasificación (DATA_MODEL §5.2, AD-06, INV-01, INV-02, INV-07).
-- Solo `service_role` las ejecuta (SEC-03). Todas bloquean la fila antes de comprobar el estado.

create function public.apply_ticket_classification(
  p_ticket_id uuid,
  p_category text,
  p_confidence numeric,
  p_reason text,
  p_model_id text,
  p_prompt_version text,
  p_attempts integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.tickets;
  v_owner uuid;
  v_confidence numeric(4, 3) := round(p_confidence, 3);
begin
  select * into v_ticket from public.tickets where id = p_ticket_id for update;

  if v_ticket.classification_status = 'classified' then
    return false;
  end if;

  -- El responsable vigente se lee en el momento de clasificar (INV-07).
  select owner_id into v_owner from public.categories where code = p_category;

  update public.tickets
     set classification_status = 'classified',
         classification_source = 'llm',
         category_code = p_category,
         model_category_code = p_category,
         model_confidence = v_confidence,
         model_reason = p_reason,
         model_id = p_model_id,
         prompt_version = p_prompt_version,
         classified_at = now(),
         assignee_id = v_owner,
         status = 'new',
         classification_attempts = classification_attempts + p_attempts,
         last_classification_error = null
   where id = p_ticket_id;

  insert into public.ticket_events
    (ticket_id, type, actor_id, to_status, to_category_code, to_assignee_id, details)
  values
    (p_ticket_id, 'classified', null, 'new', p_category, v_owner,
     jsonb_build_object(
       'confidence', v_confidence,
       'model_id', p_model_id,
       'prompt_version', p_prompt_version,
       'attempts', p_attempts));

  return true;
end
$$;

revoke execute on function public.apply_ticket_classification(uuid, text, numeric, text, text, text, integer)
  from public, anon, authenticated;
grant execute on function public.apply_ticket_classification(uuid, text, numeric, text, text, text, integer)
  to service_role;
