-- AT-31 (T2-06, CA-15): cada responsable lee solo lo suyo (DATA_MODEL §6, SEC-01, RNF-08).
-- Un solo bloque DO. Cada caso se ejecuta como authenticated con los claims JWT del usuario
-- (SET LOCAL ROLE + request.jwt.claims) y cuenta las filas que ve. Todo se deshace al final con una
-- excepción controlada; el bloque solo falla, con la lista de discrepancias.
do $$
declare
  admin_user constant uuid := '00000000-0000-4000-8000-0000000000a1';
  owner_a constant uuid := '00000000-0000-4000-8000-0000000000b1';
  owner_b constant uuid := '00000000-0000-4000-8000-0000000000b2';
  t_a1 constant uuid := '00000000-0000-4000-8000-0000000000c1';
  t_a2 constant uuid := '00000000-0000-4000-8000-0000000000c2';
  t_b1 constant uuid := '00000000-0000-4000-8000-0000000000c3';
  t_pending constant uuid := '00000000-0000-4000-8000-0000000000c4';
  test_case record;
  seen bigint;
  failures text[] := '{}';
begin
  begin
    insert into auth.users (id, email)
      values (admin_user, 'at31-admin@example.test'), (owner_a, 'at31-a@example.test'), (owner_b, 'at31-b@example.test');
    insert into public.profiles (id, full_name, role)
      values (admin_user, 'Administrador', 'admin'), (owner_a, 'Responsable A', 'owner'), (owner_b, 'Responsable B', 'owner');
    insert into public.categories (code, name, owner_id, sort_order)
      values ('reservas', 'Reservas', owner_a, 1), ('facturacion', 'Facturación', owner_b, 2);
    -- Tres tickets clasificados (dos de A, uno de B) y uno sin clasificar, con un evento cada uno.
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by,
        classification_status, classification_source, category_code, assignee_id, status)
      values (t_a1, 'manual_entry', 'Ana', 'ana@example.test', 'A1', 'Cuerpo', now(), admin_user, 'classified', 'manual_assignment', 'reservas', owner_a, 'new'),
             (t_a2, 'manual_entry', 'Ana', 'ana@example.test', 'A2', 'Cuerpo', now(), admin_user, 'classified', 'manual_assignment', 'reservas', owner_a, 'new'),
             (t_b1, 'manual_entry', 'Beto', 'beto@example.test', 'B1', 'Cuerpo', now(), admin_user, 'classified', 'manual_assignment', 'facturacion', owner_b, 'new');
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by)
      values (t_pending, 'manual_entry', 'Pia', 'pia@example.test', 'Sin clasificar', 'Cuerpo', now(), admin_user);
    insert into public.ticket_events (ticket_id, type)
      values (t_a1, 'created'), (t_a2, 'created'), (t_b1, 'created'), (t_pending, 'created');

    for test_case in
      select * from (values
        ('administrador ve todos los tickets', admin_user, 'select count(*) from public.tickets', 4),
        ('administrador ve todos los eventos', admin_user, 'select count(*) from public.ticket_events', 4),
        ('responsable A ve solo sus tickets', owner_a, 'select count(*) from public.tickets', 2),
        ('responsable A no ve el ticket de B por id', owner_a, format('select count(*) from public.tickets where id = %L', t_b1), 0),
        ('responsable A no ve el ticket sin clasificar', owner_a, format('select count(*) from public.tickets where id = %L', t_pending), 0),
        ('responsable A ve solo los eventos de sus tickets', owner_a, 'select count(*) from public.ticket_events', 2),
        ('responsable A no ve el evento del ticket de B', owner_a, format('select count(*) from public.ticket_events where ticket_id = %L', t_b1), 0),
        ('responsable B ve solo su ticket', owner_b, 'select count(*) from public.tickets', 1),
        ('responsable B ve solo el evento de su ticket', owner_b, 'select count(*) from public.ticket_events', 1),
        ('responsable B no ve los tickets de A por id', owner_b, format('select count(*) from public.tickets where id in (%L, %L)', t_a1, t_a2), 0),
        ('responsable A lee todos los perfiles', owner_a, 'select count(*) from public.profiles', 3),
        ('responsable B lee todas las categorías', owner_b, 'select count(*) from public.categories', 2),
        ('administrador lee todos los perfiles y categorías', admin_user, 'select (select count(*) from public.profiles) + (select count(*) from public.categories)', 5)
      ) as cases(label, user_id, statement, expected)
    loop
      begin
        perform set_config('request.jwt.claims',
                           json_build_object('sub', test_case.user_id, 'role', 'authenticated')::text, true);
        set local role authenticated;
        execute test_case.statement into seen;
      exception when others then
        seen := -1;
        failures := failures || format('%s: error %s', test_case.label, sqlstate);
      end;
      reset role;
      if seen <> test_case.expected and seen <> -1 then
        failures := failures || format('%s: esperado %s filas, obtenido %s', test_case.label, test_case.expected, seen);
      end if;
    end loop;

    raise exception using errcode = 'P0001', message = 'at31-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'at31-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'AT-31 aislamiento de lectura: %', array_to_string(failures, ' | ');
  end if;
end
$$;
