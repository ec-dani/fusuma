-- AT-32 (T2-06, CA-16): anon y authenticated no leen ni escriben directamente (DATA_MODEL §6).
-- Un solo bloque DO. Cada caso se ejecuta con el rol indicado (SET LOCAL ROLE) y debe fallar con 42501
-- y un mensaje de privilegios («permission denied for table»), no de RLS («row-level security»): la
-- denegación es por privilegios, no por filtrado de filas. Todo se deshace al final.
do $$
declare
  owner_a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  t_main constant uuid := '00000000-0000-4000-8000-0000000000c1';
  test_case record;
  got text;
  message text;
  failures text[] := '{}';
begin
  begin
    insert into auth.users (id, email) values (owner_a, 'at32-a@example.test');
    insert into public.profiles (id, full_name, role) values (owner_a, 'Responsable A', 'owner');
    insert into public.categories (code, name, owner_id, sort_order) values ('reservas', 'Reservas', owner_a, 1);
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by)
      values (t_main, 'manual_entry', 'Ana', 'ana@example.test', 'Asunto', 'Cuerpo', now(), owner_a);
    insert into public.ticket_events (ticket_id, type) values (t_main, 'created');

    for test_case in
      select r.role, c.label, c.statement
        from (values
          ('INSERT en tickets',
           format('insert into public.tickets (source, from_name, from_email, subject, body, received_at, created_by) '
                  || 'values (%L, %L, %L, %L, %L, now(), %L)', 'manual_entry', 'Eva', 'eva@example.test', 'A', 'B', owner_a)),
          ('UPDATE de tickets', 'update public.tickets set reassigned_unseen = true'),
          ('DELETE de tickets', 'delete from public.tickets'),
          ('INSERT en ticket_events', format('insert into public.ticket_events (ticket_id, type) values (%L, %L)', t_main, 'created')),
          ('UPDATE de ticket_events', 'update public.ticket_events set type = type'),
          ('DELETE de ticket_events', 'delete from public.ticket_events')
        ) as c(label, statement)
        cross join (values ('anon'), ('authenticated')) as r(role)
    loop
      begin
        execute format('set local role %I', test_case.role);
        execute test_case.statement;
        got := 'ok';
        message := '';
      exception when others then
        got := sqlstate;
        message := sqlerrm;
      end;
      reset role;
      if got <> '42501' or message not like 'permission denied for table%' then
        failures := failures || format('%s (%s): esperado 42501 de privilegios, obtenido %s «%s»',
                                       test_case.label, test_case.role, got, message);
      end if;
    end loop;

    -- anon no lee ninguna de las cuatro tablas (DA-5: 42501, no «0 filas»).
    for test_case in
      select * from (values ('profiles'), ('categories'), ('tickets'), ('ticket_events')) as tables(table_name)
    loop
      begin
        set local role anon;
        execute format('select count(*) from public.%I', test_case.table_name);
        got := 'ok';
        message := '';
      exception when others then
        got := sqlstate;
        message := sqlerrm;
      end;
      reset role;
      if got <> '42501' or message not like 'permission denied for table%' then
        failures := failures || format('SELECT de anon en %s: esperado 42501 de privilegios, obtenido %s «%s»',
                                       test_case.table_name, got, message);
      end if;
    end loop;

    raise exception using errcode = 'P0001', message = 'at32-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'at32-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'AT-32 escritura directa: %', array_to_string(failures, ' | ');
  end if;
end
$$;
