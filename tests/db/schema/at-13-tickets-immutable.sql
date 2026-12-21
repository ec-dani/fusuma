-- AT-13 (T2-04, CA-5): triggers de tickets (DATA_MODEL §3.3, INV-03, INV-05, DD-4 y DD-6 de T2-04).
-- Un solo bloque DO, porque `supabase db query` no admite varias sentencias. Cada caso se ejecuta
-- en su propio subbloque con el rol indicado (SET LOCAL ROLE) y se compara el SQLSTATE obtenido con
-- el esperado ('ok' si debe pasar). El trigger de inmutabilidad lanza 23000. Todo se deshace al
-- final con una excepción controlada; el bloque solo falla, con la lista de discrepancias.
do $$
declare
  owner_a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  owner_b constant uuid := '00000000-0000-4000-8000-0000000000b2';
  t_llm constant uuid := '00000000-0000-4000-8000-0000000000c1';
  t_manual constant uuid := '00000000-0000-4000-8000-0000000000c2';
  t_pending constant uuid := '00000000-0000-4000-8000-0000000000c3';
  t_old constant uuid := '00000000-0000-4000-8000-0000000000c4';
  t_email_nocreator constant uuid := '00000000-0000-4000-8000-0000000000c5';
  test_case record;
  got text;
  new_updated_at timestamptz;
  failures text[] := '{}';
begin
  begin
    -- Datos de partida, con el rol del propietario.
    insert into auth.users (id, email)
      values (owner_a, 'at13-a@example.test'), (owner_b, 'at13-b@example.test');
    insert into public.profiles (id, full_name, role)
      values (owner_a, 'Responsable A', 'owner'), (owner_b, 'Responsable B', 'owner');
    insert into public.categories (code, name, owner_id, sort_order)
      values ('reservas', 'Reservas', owner_a, 1), ('facturacion', 'Facturación', owner_a, 2);
    -- Clasificado por el LLM, de correo.
    insert into public.tickets (id, source, external_id, from_name, from_email, subject, body, received_at,
        classification_status, classification_source, category_code, assignee_id, status,
        model_category_code, model_confidence, model_reason, model_id, prompt_version, classified_at)
      values (t_llm, 'email', 'MAIL-1', 'Luis', 'luis@example.test', 'Asunto', 'Cuerpo', '2026-01-01T10:00:00Z',
        'classified', 'llm', 'reservas', owner_b, 'new',
        'reservas', 0.9, 'Motivo', 'proveedor/modelo', 'v1', now());
    -- Manual sin external_id.
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by)
      values (t_manual, 'manual_entry', 'Ana', 'ana@example.test', 'Asunto', 'Cuerpo', now(), owner_a);
    -- Sin clasificar.
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by)
      values (t_pending, 'manual_entry', 'Eva', 'eva@example.test', 'Asunto', 'Cuerpo', now(), owner_a);
    -- Con updated_at antiguo: dentro de una transacción now() es constante y coincidiría con el del INSERT.
    insert into public.tickets (id, source, from_name, from_email, subject, body, received_at, created_by,
        created_at, updated_at)
      values (t_old, 'manual_entry', 'Ivo', 'ivo@example.test', 'Asunto', 'Cuerpo', now(), owner_a,
        '2000-01-01', '2000-01-01');
    -- De correo y sin created_by, para el paso de nulo a valor.
    insert into public.tickets (id, source, external_id, from_name, from_email, subject, body, received_at)
      values (t_email_nocreator, 'email', 'MAIL-2', 'Mar', 'mar@example.test', 'Asunto', 'Cuerpo', now());

    for test_case in
      select c.label, r.role, c.statement, c.expected
        from (values
          ('#1a cambiar source', format('update public.tickets set source = %L where id = %L', 'manual_entry', t_llm), '23000'),
          ('#1b cambiar external_id', format('update public.tickets set external_id = %L where id = %L', 'MAIL-9', t_llm), '23000'),
          ('#1c cambiar from_name', format('update public.tickets set from_name = %L where id = %L', 'Otro', t_llm), '23000'),
          ('#1d cambiar from_email', format('update public.tickets set from_email = %L where id = %L', 'otro@example.test', t_llm), '23000'),
          ('#1e cambiar subject', format('update public.tickets set subject = %L where id = %L', 'Otro asunto', t_llm), '23000'),
          ('#1f cambiar body', format('update public.tickets set body = %L where id = %L', 'Otro cuerpo', t_llm), '23000'),
          ('#1g cambiar received_at', format('update public.tickets set received_at = now() where id = %L', t_llm), '23000'),
          ('#1h cambiar created_by', format('update public.tickets set created_by = %L where id = %L', owner_b, t_manual), '23000'),
          ('#1i external_id de nulo a un valor', format('update public.tickets set external_id = %L where id = %L', 'MAIL-9', t_manual), '23000'),
          ('#1j created_by de nulo a un valor', format('update public.tickets set created_by = %L where id = %L', owner_a, t_email_nocreator), '23000'),
          ('#2 columnas inmutables al valor que ya tienen, incluidas las nulas',
           format('update public.tickets set source = source, external_id = external_id, from_name = from_name, '
                  || 'from_email = from_email, subject = subject, body = body, received_at = received_at, '
                  || 'created_by = created_by where id in (%L, %L, %L)', t_llm, t_manual, t_email_nocreator),
           'ok'),
          ('#3a model_category_code a otro valor', format('update public.tickets set model_category_code = %L where id = %L', 'facturacion', t_llm), '23000'),
          ('#3b model_category_code a nulo', format('update public.tickets set model_category_code = null where id = %L', t_llm), '23000'),
          ('#3c model_category_code al mismo valor', format('update public.tickets set model_category_code = %L where id = %L', 'reservas', t_llm), 'ok'),
          ('#4 model_category_code de nulo a un valor al clasificar un ticket pending',
           format('update public.tickets set classification_status = %L, classification_source = %L, category_code = %L, '
                  || 'assignee_id = %L, status = %L, model_category_code = %L, model_confidence = 0.8, model_reason = %L, '
                  || 'model_id = %L, prompt_version = %L, classified_at = now() where id = %L',
                  'classified', 'llm', 'reservas', owner_b, 'new', 'reservas', 'Motivo', 'proveedor/modelo', 'v1', t_pending),
           'ok'),
          ('#5a cambiar status', format('update public.tickets set status = %L where id = %L', 'in_progress', t_llm), 'ok'),
          ('#5b cambiar category_code', format('update public.tickets set category_code = %L where id = %L', 'facturacion', t_llm), 'ok'),
          ('#5c cambiar assignee_id', format('update public.tickets set assignee_id = %L where id = %L', owner_a, t_llm), 'ok'),
          ('#5d cambiar reassigned_unseen', format('update public.tickets set reassigned_unseen = true where id = %L', t_llm), 'ok')
        ) as c(label, statement, expected)
        cross join (values ('postgres'), ('service_role')) as r(role)
    loop
      begin
        execute format('set local role %I', test_case.role);
        execute test_case.statement;
        got := 'ok';
      exception when others then
        got := sqlstate;
      end;
      reset role;
      if got <> test_case.expected then
        failures := failures || format('%s (%s): esperado %s, obtenido %s',
                                       test_case.label, test_case.role, test_case.expected, got);
      end if;
    end loop;

    -- #7: un trigger corre con el rol que escribe aunque este no tenga EXECUTE sobre la función
    -- (DD-9). Se le dan SELECT y UPDATE y unas políticas provisionales, que se deshacen con todo lo demás.
    grant select, update on public.tickets to authenticated;
    create policy at13_provisional_select on public.tickets for select to authenticated using (true);
    create policy at13_provisional_update on public.tickets for update to authenticated using (true) with check (true);
    for test_case in
      select * from (values
        ('#7a authenticated cambia una columna inmutable', format('update public.tickets set subject = %L where id = %L', 'Otro', t_llm), '23000'),
        ('#7b authenticated cambia status', format('update public.tickets set status = %L where id = %L', 'resolved', t_llm), 'ok')
      ) as cases(label, statement, expected)
    loop
      begin
        set local role authenticated;
        execute test_case.statement;
        got := 'ok';
      exception when others then
        got := sqlstate;
      end;
      reset role;
      if got <> test_case.expected then
        failures := failures || format('%s: esperado %s, obtenido %s', test_case.label, test_case.expected, got);
      end if;
    end loop;

    -- #6: updated_at pasa a now() en cada UPDATE y el valor enviado a mano se ignora.
    begin
      update public.tickets set reassigned_unseen = false where id = t_old;
      select updated_at into new_updated_at from public.tickets where id = t_old;
      if new_updated_at is distinct from now() then
        failures := failures || format('#6a updated_at tras un UPDATE: esperado now(), obtenido %s', new_updated_at);
      end if;
    exception when others then
      failures := failures || format('#6a error %s', sqlstate);
    end;
    begin
      update public.tickets set updated_at = '2001-01-01', reassigned_unseen = false where id = t_manual;
      select updated_at into new_updated_at from public.tickets where id = t_manual;
      if new_updated_at is distinct from now() then
        failures := failures || format('#6b updated_at enviado a mano: esperado now(), obtenido %s', new_updated_at);
      end if;
    exception when others then
      failures := failures || format('#6b error %s', sqlstate);
    end;

    raise exception using errcode = 'P0001', message = 'at13-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'at13-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'AT-13 triggers de tickets: %', array_to_string(failures, ' | ');
  end if;
end
$$;
