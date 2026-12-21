-- AT-41 (T2-05, CA-7): restricciones de ticket_events (DATA_MODEL §3.4, INV-09).
-- Un solo bloque DO, porque `supabase db query` no admite varias sentencias. Cada caso se ejecuta en
-- su propio subbloque y se compara el SQLSTATE obtenido con el esperado ('ok' si debe pasar). Todo
-- se deshace al final con una excepción controlada; el bloque solo falla, con la lista de
-- discrepancias, si algún caso no da lo esperado.
do $$
declare
  owner_a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  owner_b constant uuid := '00000000-0000-4000-8000-0000000000b2';
  missing_user constant uuid := '00000000-0000-4000-8000-000000000009';
  t_main constant uuid := '00000000-0000-4000-8000-0000000000c1';
  t_missing constant uuid := '00000000-0000-4000-8000-0000000000c9';
  test_case record;
  event_type text;
  got text;
  first_event record;
  failures text[] := '{}';
begin
  begin
    insert into auth.users (id, email)
      values (owner_a, 'at41e-a@example.test'), (owner_b, 'at41e-b@example.test');
    insert into public.profiles (id, full_name, role)
      values (owner_a, 'Responsable A', 'owner'), (owner_b, 'Responsable B', 'owner');
    insert into public.categories (code, name, owner_id, sort_order)
      values ('reservas', 'Reservas', owner_a, 1), ('facturacion', 'Facturación', owner_a, 2);
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by)
      values (t_main, 'manual_entry', 'Ana', 'ana@example.test', 'Asunto', 'Cuerpo', now(), owner_a);

    for test_case in
      select * from (values
        ('#1a evento mínimo (ticket_id y type)',
         format('insert into public.ticket_events (ticket_id, type) values (%L, %L)', t_main, 'created'), 'ok'),
        ('#2a ticket_id que no existe',
         format('insert into public.ticket_events (ticket_id, type) values (%L, %L)', t_missing, 'created'), '23503'),
        ('#2b from_category_code que no existe',
         format('insert into public.ticket_events (ticket_id, type, from_category_code) values (%L, %L, %L)', t_main, 'category_corrected', 'no_existe'), '23503'),
        ('#2c to_category_code que no existe',
         format('insert into public.ticket_events (ticket_id, type, to_category_code) values (%L, %L, %L)', t_main, 'category_corrected', 'no_existe'), '23503'),
        ('#2d actor_id que no existe',
         format('insert into public.ticket_events (ticket_id, type, actor_id) values (%L, %L, %L)', t_main, 'created', missing_user), '23503'),
        ('#2e from_assignee_id que no existe',
         format('insert into public.ticket_events (ticket_id, type, from_assignee_id) values (%L, %L, %L)', t_main, 'category_corrected', missing_user), '23503'),
        ('#2f to_assignee_id que no existe',
         format('insert into public.ticket_events (ticket_id, type, to_assignee_id) values (%L, %L, %L)', t_main, 'category_corrected', missing_user), '23503'),
        ('#3a ticket_id nulo',
         format('insert into public.ticket_events (ticket_id, type) values (null, %L)', 'created'), '23502'),
        ('#3b type nulo',
         format('insert into public.ticket_events (ticket_id, type) values (%L, null)', t_main), '23502'),
        ('#4a type fuera del tipo',
         format('insert into public.ticket_events (ticket_id, type) values (%L, %L)', t_main, 'inventado'), '22P02'),
        ('#4b from_status fuera del tipo',
         format('insert into public.ticket_events (ticket_id, type, from_status) values (%L, %L, %L)', t_main, 'status_changed', 'inventado'), '22P02'),
        ('#4c to_status fuera del tipo',
         format('insert into public.ticket_events (ticket_id, type, to_status) values (%L, %L, %L)', t_main, 'status_changed', 'inventado'), '22P02'),
        ('#5a actor nulo (sistema) con details',
         format('insert into public.ticket_events (ticket_id, type, actor_id, details) values (%L, %L, null, %L::jsonb)', t_main, 'classified', '{"confidence": 0.9}'), 'ok'),
        ('#5b evento con todos los campos',
         format('insert into public.ticket_events (ticket_id, type, actor_id, from_status, to_status, from_category_code, '
                || 'to_category_code, from_assignee_id, to_assignee_id, details) values (%L, %L, %L, %L, %L, %L, %L, %L, %L, %L::jsonb)',
                t_main, 'category_corrected', owner_a, 'new', 'in_progress', 'reservas', 'facturacion', owner_a, owner_b, '{"modal": "keep_resolved"}'), 'ok'),
        ('#6 valor explícito en id (GENERATED ALWAYS)',
         format('insert into public.ticket_events (id, ticket_id, type) values (1000, %L, %L)', t_main, 'created'), '428C9'),
        ('#7 borrar un ticket que tiene eventos (ON DELETE RESTRICT)',
         format('delete from public.tickets where id = %L', t_main), '23503')
      ) as cases(label, statement, expected)
    loop
      begin
        execute test_case.statement;
        got := 'ok';
      exception when others then
        got := sqlstate;
      end;
      if got <> test_case.expected then
        failures := failures || format('%s: esperado %s, obtenido %s', test_case.label, test_case.expected, got);
      end if;
    end loop;

    -- #1b: cada uno de los siete valores de type se acepta.
    for event_type in select unnest(enum_range(null::public.ticket_event_type))::text loop
      begin
        insert into public.ticket_events (ticket_id, type) values (t_main, event_type::public.ticket_event_type);
      exception when others then
        failures := failures || format('#1b type %s: error %s', event_type, sqlstate);
      end;
    end loop;
    if (select count(*) from unnest(enum_range(null::public.ticket_event_type))) <> 7 then
      failures := failures || '#1b el tipo ticket_event_type no tiene siete valores'::text;
    end if;

    -- #1c: id crece y created_at toma now().
    begin
      select min(id) as first_id, max(id) as last_id, bool_and(created_at = now()) as all_now, count(*) as total
        into first_event from public.ticket_events where ticket_id = t_main;
      if first_event.first_id is null or first_event.last_id <= first_event.first_id
         or first_event.all_now is not true or first_event.total < 3 then
        failures := failures || format('#1c id creciente y created_at = now(): %s', first_event);
      end if;
    exception when others then
      failures := failures || format('#1c comprobación de id y created_at: error %s', sqlstate);
    end;

    raise exception using errcode = 'P0001', message = 'at41e-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'at41e-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'AT-41 restricciones de ticket_events: %', array_to_string(failures, ' | ');
  end if;
end
$$;
