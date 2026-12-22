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
declare
  v_created text[];
  v_item jsonb;
  v_keys text[];
  v_invalid boolean;
  v_expected constant text[] :=
    array['body', 'external_id', 'from_email', 'from_name', 'received_at', 'subject'];
begin
  -- Forma del lote: array de objetos con exactamente las seis claves, todas de texto, y un
  -- received_at que se pueda convertir. Cualquier otra cosa es invalid_input (DATA_MODEL §5.2) y
  -- no se inserta nada. Los límites de longitud y formato son los de la tabla.
  if p_emails is null or jsonb_typeof(p_emails) <> 'array' then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;
  for v_item in select e from jsonb_array_elements(p_emails) as t(e) loop
    v_invalid := jsonb_typeof(v_item) <> 'object';
    if not v_invalid then
      select array_agg(k order by k) into v_keys from jsonb_object_keys(v_item) as k;
      v_invalid := v_keys is distinct from v_expected
        or exists (
          select 1 from jsonb_each(v_item) as kv where jsonb_typeof(kv.value) <> 'string'
        );
    end if;
    if not v_invalid then
      begin
        perform (v_item ->> 'received_at')::timestamptz;
      exception when invalid_datetime_format or datetime_field_overflow
                or invalid_text_representation then
        v_invalid := true;
      end;
    end if;
    if v_invalid then
      raise exception using errcode = 'P0001', message = 'invalid_input';
    end if;
  end loop;

  -- Sentencia 1: inserta ordenado por (external_id, orden en el lote), con solo la primera aparición
  -- de cada external_id, y los eventos de lo realmente creado (INV-08). Los CTE que modifican datos se
  -- ejecutan siempre hasta el final. Se guardan los external_id creados.
  with batch as (
    select e, ord
      from jsonb_array_elements(p_emails) with ordinality as t(e, ord)
  ),
  first_of as (
    select distinct on (b.e ->> 'external_id') b.e, b.ord
      from batch b
     order by b.e ->> 'external_id', b.ord
  ),
  ins as (
    insert into public.tickets (source, external_id, from_name, from_email, subject, body, received_at)
    select 'email', f.e ->> 'external_id', f.e ->> 'from_name', f.e ->> 'from_email',
           f.e ->> 'subject', f.e ->> 'body', (f.e ->> 'received_at')::timestamptz
      from first_of f
     order by f.e ->> 'external_id'
    on conflict (source, external_id) do nothing
    returning id, external_id
  ),
  ev as (
    insert into public.ticket_events (ticket_id, type)
    select id, 'created' from ins
    returning 1
  )
  select coalesce(array_agg(ins.external_id), '{}') into v_created from ins;

  -- Sentencia 2: una consulta nueva (snapshot nuevo en READ COMMITTED) ve también las filas que otra
  -- transacción confirmó mientras esta esperaba. `created` solo en la primera aparición creada.
  return query
  select r.ext, t.id, (r.ext = any (v_created) and r.ord = r.first_ord)
    from (
      select b.e ->> 'external_id' as ext, b.ord,
             min(b.ord) over (partition by b.e ->> 'external_id') as first_ord
        from jsonb_array_elements(p_emails) with ordinality as b(e, ord)
    ) r
    join public.tickets t on t.source = 'email' and t.external_id = r.ext
   order by r.ord;
end
$$;

revoke execute on function public.import_email_tickets(jsonb) from public, anon, authenticated;
grant execute on function public.import_email_tickets(jsonb) to service_role;
