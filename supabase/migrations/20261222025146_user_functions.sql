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

  select * into v_ticket from public.tickets where id = p_ticket_id for update;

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

  select * into v_ticket from public.tickets where id = p_ticket_id for update;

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
begin
  select * into v_ticket from public.tickets where id = p_ticket_id;
  select owner_id into v_owner from public.categories where code = p_category;

  update public.tickets
     set category_code = p_category,
         assignee_id = v_owner,
         reviewed_by = v_uid,
         reviewed_at = now(),
         reassigned_unseen = true
   where id = p_ticket_id;

  insert into public.ticket_events
    (ticket_id, type, actor_id, from_category_code, to_category_code, from_assignee_id, to_assignee_id)
  values
    (p_ticket_id, 'category_corrected', v_uid, v_ticket.category_code, p_category,
     v_ticket.assignee_id, v_owner);

  return true;
end
$$;

revoke execute on function public.correct_ticket_category(uuid, text, public.resolved_correction_action)
  from public, anon;
grant execute on function public.correct_ticket_category(uuid, text, public.resolved_correction_action)
  to authenticated;
