-- T3-08 · Vista ticket_summary (DATA_MODEL §4, RF-22, SEC-01).
-- security_invoker = true: la vista aplica el RLS de quien consulta, así que cada responsable
-- cuenta solo sus tickets y no ve la fila sin clasificar (sin responsable). Una fila por
-- combinación existente de (status, assignee_id); status y assignee_id nulos = sin clasificar
-- (pending y failed juntos). Sin totales ni filas de cero: los pone la consulta de lectura.

create view public.ticket_summary
with (security_invoker = true) as
select t.status, t.assignee_id, count(*) as ticket_count
  from public.tickets t
 group by t.status, t.assignee_id;

-- Solo lectura para usuarios autenticados; anon nada (DATA_MODEL §6). service_role conserva los
-- privilegios que Supabase le da por defecto.
revoke all on public.ticket_summary from public, anon, authenticated;
grant select on public.ticket_summary to authenticated;
