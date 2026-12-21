-- AT-35 (T2-05, CA-8): ticket_events es solo de inserción (DATA_MODEL §3.4, INV-09, SEC-04).
-- Un solo bloque DO. Cada caso se ejecuta con el rol indicado (SET LOCAL ROLE) y se compara el
-- SQLSTATE con el esperado; el trigger lanza 23000. A authenticated se le dan SELECT, UPDATE y
-- DELETE y unas políticas provisionales para que la sentencia llegue a la fila: así se prueba que
-- el trigger corre con el rol que escribe aunque este no tenga EXECUTE sobre la función (DD-9). La
-- denegación por privilegios de authenticated es de AT-32 (T2-06). Todo se deshace al final.
do $$
declare
  owner_a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  t_main constant uuid := '00000000-0000-4000-8000-0000000000c1';
  test_case record;
  got text;
  failures text[] := '{}';
begin
  begin
    insert into auth.users (id, email) values (owner_a, 'at35-a@example.test');
    insert into public.profiles (id, full_name, role) values (owner_a, 'Responsable A', 'owner');
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by)
      values (t_main, 'manual_entry', 'Ana', 'ana@example.test', 'Asunto', 'Cuerpo', now(), owner_a);
    insert into public.ticket_events (ticket_id, type) values (t_main, 'created');

    grant select, update, delete on public.ticket_events to authenticated;
    create policy at35_provisional_select on public.ticket_events for select to authenticated using (true);
    create policy at35_provisional_update on public.ticket_events for update to authenticated using (true) with check (true);
    create policy at35_provisional_delete on public.ticket_events for delete to authenticated using (true);

    for test_case in
      select r.role, c.label, c.statement
        from (values
          ('#1 UPDATE de un evento', 'update public.ticket_events set type = ''classified'''),
          ('#2 UPDATE que no cambia nada', 'update public.ticket_events set type = type'),
          ('#3 DELETE de un evento', 'delete from public.ticket_events')
        ) as c(label, statement)
        cross join (values ('postgres'), ('service_role'), ('authenticated')) as r(role)
    loop
      begin
        execute format('set local role %I', test_case.role);
        execute test_case.statement;
        got := 'ok';
      exception when others then
        got := sqlstate;
      end;
      reset role;
      if got <> '23000' then
        failures := failures || format('%s (%s): esperado 23000, obtenido %s', test_case.label, test_case.role, got);
      end if;
    end loop;

    if (select count(*) from public.ticket_events where ticket_id = t_main) <> 1 then
      failures := failures || '#4 el evento no sigue intacto tras los intentos'::text;
    end if;

    raise exception using errcode = 'P0001', message = 'at35-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'at35-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'AT-35 ticket_events solo de inserción: %', array_to_string(failures, ' | ');
  end if;
end
$$;
