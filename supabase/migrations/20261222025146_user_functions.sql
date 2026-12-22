-- T3-02 · Funciones de usuario (DATA_MODEL §5.1, AD-04, INV-08, SEC-02, SEC-03).
-- Las ejecuta solo `authenticated`; el actor es siempre auth.uid(). Convención de errores: DATA_MODEL §5.
-- Orden de comprobaciones (DD-3): usuario presente, rol, argumentos, ticket y visibilidad, clasificado,
-- «nada que hacer», opción de reapertura.

create function public.move_ticket(
  p_ticket_id uuid,
  p_status public.ticket_status
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ticket public.tickets;
begin
  -- Sin usuario (por ejemplo, la clave secreta) no hay actor: no se actúa.
  if v_uid is null then
    raise exception using errcode = 'P0001', message = 'forbidden';
  end if;

  if p_ticket_id is null or p_status is null then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  -- La visibilidad va en el WHERE para no bloquear un ticket ajeno: un responsable no debe poder
  -- retener filas de otros ni notar su existencia por la espera.
  select * into v_ticket from public.tickets
   where id = p_ticket_id and (private.is_admin() or assignee_id = v_uid)
     for update;

  -- SECURITY DEFINER no pasa por RLS: la visibilidad se reproduce a mano (DD-2). «No existe» y
  -- «no es tuyo» dan el mismo error (SEC-14).
  -- `assignee_id` es nulo en un ticket sin clasificar: sin coalesce, `null` hace que el `if` no se cumpla
  -- y el responsable vería `ticket_not_classified` en lugar de `ticket_not_found`.
  if not found or not (private.is_admin() or coalesce(v_ticket.assignee_id = v_uid, false)) then
    raise exception using errcode = 'P0001', message = 'ticket_not_found';
  end if;

  if v_ticket.classification_status <> 'classified' then
    raise exception using errcode = 'P0001', message = 'ticket_not_classified';
  end if;

  if v_ticket.status = p_status then
    return false;
  end if;

  -- Solo el responsable quita la marca «Reasignado»; el administrador no (DP-17).
  update public.tickets
     set status = p_status,
         reassigned_unseen = case when assignee_id = v_uid then false else reassigned_unseen end
   where id = p_ticket_id;

  insert into public.ticket_events (ticket_id, type, actor_id, from_status, to_status)
  values (p_ticket_id, 'status_changed', v_uid, v_ticket.status, p_status);

  return true;
end
$$;

revoke execute on function public.move_ticket(uuid, public.ticket_status) from public, anon;
grant execute on function public.move_ticket(uuid, public.ticket_status) to authenticated;

create function public.mark_ticket_seen(
  p_ticket_id uuid
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ticket public.tickets;
begin
  if v_uid is null then
    raise exception using errcode = 'P0001', message = 'forbidden';
  end if;

  if p_ticket_id is null then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  select * into v_ticket from public.tickets
   where id = p_ticket_id and (private.is_admin() or assignee_id = v_uid)
     for update;

  if not found or not (private.is_admin() or coalesce(v_ticket.assignee_id = v_uid, false)) then
    raise exception using errcode = 'P0001', message = 'ticket_not_found';
  end if;

  -- La marca es un aviso para el responsable: solo él la quita y no genera evento (DP-17).
  if v_ticket.assignee_id is distinct from v_uid or not v_ticket.reassigned_unseen then
    return false;
  end if;

  update public.tickets set reassigned_unseen = false where id = p_ticket_id;
  return true;
end
$$;

revoke execute on function public.mark_ticket_seen(uuid) from public, anon;
grant execute on function public.mark_ticket_seen(uuid) to authenticated;

create function public.correct_ticket_category(
  p_ticket_id uuid,
  p_category text,
  p_resolved_action public.resolved_correction_action default null
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ticket public.tickets;
  v_owner uuid;
  v_status public.ticket_status;
begin
  -- Sin usuario (por ejemplo, la clave secreta) no hay actor; solo el administrador corrige. El rol va
  -- antes que todo lo demás para no revelar si un ticket existe (DD-3).
  if v_uid is null or not private.is_admin() then
    raise exception using errcode = 'P0001', message = 'forbidden';
  end if;

  -- Argumentos antes de bloquear la fila: una categoría inexistente no tiene responsable.
  select owner_id into v_owner from public.categories where code = p_category;
  if p_ticket_id is null or p_category is null or v_owner is null then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'ticket_not_found';
  end if;

  if v_ticket.classification_status <> 'classified' then
    raise exception using errcode = 'P0001', message = 'ticket_not_classified';
  end if;

  -- La misma categoría gana a la comprobación de la opción: es idempotente ante un doble envío (DD-3).
  if v_ticket.category_code = p_category then
    return false;
  end if;

  -- La opción viene si y solo si el ticket está Resuelto.
  if v_ticket.status = 'resolved' and p_resolved_action is null then
    raise exception using errcode = 'P0001', message = 'resolved_action_required';
  end if;
  if v_ticket.status <> 'resolved' and p_resolved_action is not null then
    raise exception using errcode = 'P0001', message = 'resolved_action_not_allowed';
  end if;

  v_status := case p_resolved_action
    when 'reopen_in_progress' then 'in_progress'::public.ticket_status
    when 'reopen_new' then 'new'::public.ticket_status
    else v_ticket.status
  end;

  update public.tickets
     set category_code = p_category,
         assignee_id = v_owner,
         status = v_status,
         reviewed_by = v_uid,
         reviewed_at = now(),
         -- «Reasignado» solo si cambia el responsable (DD-5).
         reassigned_unseen = reassigned_unseen or v_owner is distinct from v_ticket.assignee_id
   where id = p_ticket_id;

  insert into public.ticket_events
    (ticket_id, type, actor_id, from_category_code, to_category_code, from_assignee_id, to_assignee_id,
     from_status, to_status, details)
  values
    (p_ticket_id, 'category_corrected', v_uid, v_ticket.category_code, p_category,
     v_ticket.assignee_id, v_owner,
     case when v_status is distinct from v_ticket.status then v_ticket.status end,
     case when v_status is distinct from v_ticket.status then v_status end,
     case when p_resolved_action is not null
          then jsonb_build_object('resolved_action', p_resolved_action) end);

  return true;
end
$$;

create function public.create_manual_ticket(
  p_from_name text,
  p_from_email text,
  p_subject text,
  p_body text
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_name text := regexp_replace(p_from_name, '^\s+|\s+$', '', 'g');
  v_email text := regexp_replace(p_from_email, '^\s+|\s+$', '', 'g');
  v_subject text := regexp_replace(p_subject, '^\s+|\s+$', '', 'g');
  v_body text := regexp_replace(p_body, '^\s+|\s+$', '', 'g');
  v_id uuid;
begin
  -- El rol va antes que la validación: un responsable no aprende nada de las reglas (DD-3).
  if v_uid is null or not private.is_admin() then
    raise exception using errcode = 'P0001', message = 'forbidden';
  end if;

  -- Mismos límites y formato que los CHECK de `tickets` (DATA_MODEL §3.3), con un error de dominio.
  if v_name is null or char_length(v_name) not between 1 and 120
     or v_email is null or char_length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
     or v_subject is null or char_length(v_subject) not between 1 and 200
     or v_body is null or char_length(v_body) not between 1 and 10000 then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  insert into public.tickets (source, from_name, from_email, subject, body, received_at, created_by)
  values ('manual_entry', v_name, v_email, v_subject, v_body, now(), v_uid)
  returning id into v_id;

  insert into public.ticket_events (ticket_id, type, actor_id)
  values (v_id, 'created', v_uid);

  return v_id;
end
$$;

revoke execute on function public.create_manual_ticket(text, text, text, text) from public, anon;
grant execute on function public.create_manual_ticket(text, text, text, text) to authenticated;

revoke execute on function public.correct_ticket_category(uuid, text, public.resolved_correction_action)
  from public, anon;
grant execute on function public.correct_ticket_category(uuid, text, public.resolved_correction_action)
  to authenticated;
