-- T3-06 · Función de sistema import_email_tickets (DATA_MODEL §5.2, RF-03, SEC-03, INV-06, INV-08).
-- Operación de sistema: solo service_role. SECURITY DEFINER con search_path vacío y nombres
-- cualificados (SECURITY_SPEC §3.4). No usa SQL dinámico: el lote es un dato, nunca texto de SQL.

create function public.import_email_tickets(p_emails jsonb)
returns table (external_id text, ticket_id uuid, created boolean)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  return query
  with batch as (
    select e, ord
      from jsonb_array_elements(p_emails) with ordinality as t(e, ord)
  ),
  ins as (
    insert into public.tickets (source, external_id, from_name, from_email, subject, body, received_at)
    select 'email', b.e ->> 'external_id', b.e ->> 'from_name', b.e ->> 'from_email',
           b.e ->> 'subject', b.e ->> 'body', (b.e ->> 'received_at')::timestamptz
      from batch b
     order by b.e ->> 'external_id', b.ord
    returning id, external_id
  ),
  ev as (
    insert into public.ticket_events (ticket_id, type)
    select id, 'created' from ins
    returning 1
  )
  select ins.external_id, ins.id, true
    from ins
    join batch b on b.e ->> 'external_id' = ins.external_id
   order by b.ord;
end
$$;

revoke execute on function public.import_email_tickets(jsonb) from public, anon, authenticated;
grant execute on function public.import_email_tickets(jsonb) to service_role;
