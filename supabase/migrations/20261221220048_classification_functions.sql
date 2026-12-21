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
  -- Orden de errores (DA-1, DD-2): argumentos, ticket, estado.
  if p_confidence is null or p_confidence < 0 or p_confidence > 1
     or p_reason is null or char_length(p_reason) not between 1 and 500
     or coalesce(p_model_id, '') = ''
     or coalesce(p_prompt_version, '') = ''
     or p_attempts is null or p_attempts < 1
     or p_category is null
     or not exists (select 1 from public.categories where code = p_category) then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'ticket_not_found';
  end if;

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

create function public.record_classification_failure(
  p_ticket_id uuid,
  p_error_code text,
  p_attempts integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.tickets;
begin
  -- Orden de errores (DA-1, DD-2): argumentos, ticket, estado. Los seis códigos son los de
  -- AI_SPECIFICATION §7; `config_error` se acepta por completitud aunque el servicio no lo registre (DA-4).
  if p_error_code is null
     or p_error_code not in ('invalid_output', 'timeout', 'rate_limited', 'provider_error', 'refused', 'config_error')
     or p_attempts is null or p_attempts < 1 then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'ticket_not_found';
  end if;

  if v_ticket.classification_status = 'classified' then
    return false;
  end if;

  update public.tickets
     set classification_status = 'failed',
         classification_attempts = classification_attempts + p_attempts,
         last_classification_error = p_error_code
   where id = p_ticket_id;

  insert into public.ticket_events (ticket_id, type, actor_id, details)
  values (p_ticket_id, 'classification_failed', null,
          jsonb_build_object('error_code', p_error_code, 'attempts', p_attempts));

  return true;
end
$$;

revoke execute on function public.record_classification_failure(uuid, text, integer)
  from public, anon, authenticated;
grant execute on function public.record_classification_failure(uuid, text, integer)
  to service_role;
