-- T3-02 · Funciones de usuario (DATA_MODEL §5.1, AD-04, INV-08, SEC-02, SEC-03).
-- Las ejecuta solo `authenticated`; el actor es siempre auth.uid(). Convención de errores: DATA_MODEL §5.

create function public.move_ticket(
  p_ticket_id uuid,
  p_status public.ticket_status
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.tickets;
begin
  select * into v_ticket from public.tickets where id = p_ticket_id;

  if v_ticket.status = p_status then
    return false;
  end if;

  update public.tickets set status = p_status where id = p_ticket_id;

  insert into public.ticket_events (ticket_id, type, actor_id, from_status, to_status)
  values (p_ticket_id, 'status_changed', (select auth.uid()), v_ticket.status, p_status);

  return true;
end
$$;

revoke execute on function public.move_ticket(uuid, public.ticket_status) from public, anon;
grant execute on function public.move_ticket(uuid, public.ticket_status) to authenticated;
