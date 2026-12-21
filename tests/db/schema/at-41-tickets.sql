-- AT-41 (T2-04, CA-4): restricciones de tickets (DATA_MODEL §3.3, INV-01 a INV-06, INV-11).
-- Un solo bloque DO, porque `supabase db query` no admite varias sentencias. Cada caso se ejecuta en
-- su propio subbloque y se compara el SQLSTATE obtenido con el esperado ('ok' si debe pasar). Un
-- caso cuyo texto empieza por '@' es un INSERT en tickets: lo que sigue son pares clave-valor de
-- jsonb_build_object que se suman a un ticket manual válido y sin clasificar. Todo se deshace al
-- final con una excepción controlada; el bloque solo falla, con la lista de discrepancias, si algún
-- caso no da lo esperado.
do $$
declare
  owner_a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  owner_b constant uuid := '00000000-0000-4000-8000-0000000000b2';
  missing_user constant uuid := '00000000-0000-4000-8000-000000000009';
  insert_sql constant text :=
    'insert into public.tickets select (jsonb_populate_record(null::public.tickets, %s)).*';
  base_obj text;
  llm_kv text;
  manual_kv text;
  test_case record;
  statement text;
  got text;
  defaults_row record;
  failures text[] := '{}';
begin
  base_obj := format(
    $o$jsonb_build_object('id', gen_random_uuid(), 'source', 'manual_entry', 'external_id', null::text,
         'from_name', 'Ana', 'from_email', 'ana@example.test', 'subject', 'Asunto', 'body', 'Cuerpo',
         'received_at', now(), 'created_by', %L::uuid, 'classification_status', 'pending',
         'classification_attempts', 0, 'reassigned_unseen', false, 'created_at', now(), 'updated_at', now())$o$,
    owner_a);
  -- Ticket clasificado por el LLM con todos sus campos.
  llm_kv := format(
    $o$'classification_status', 'classified', 'classification_source', 'llm', 'category_code', 'reservas',
       'assignee_id', %L::uuid, 'status', 'new', 'model_category_code', 'reservas', 'model_confidence', 0.9,
       'model_reason', 'Pide cambiar la fecha de la reserva', 'model_id', 'proveedor/modelo',
       'prompt_version', 'v1', 'classified_at', now()$o$,
    owner_b);
  -- Ticket asignado a mano: sin ningún dato del modelo.
  manual_kv := format(
    $o$'classification_status', 'classified', 'classification_source', 'manual_assignment',
       'category_code', 'reservas', 'assignee_id', %L::uuid, 'status', 'new'$o$,
    owner_b);

  begin
    for test_case in
      select * from (values
        ('setup: usuarios de prueba en auth.users',
         format('insert into auth.users (id, email) values (%L, %L), (%L, %L)',
                owner_a, 'at41-a@example.test', owner_b, 'at41-b@example.test'),
         'ok'),
        ('setup: perfiles',
         format('insert into public.profiles (id, full_name, role) values (%L, %L, %L), (%L, %L, %L)',
                owner_a, 'Responsable A', 'owner', owner_b, 'Responsable B', 'owner'),
         'ok'),
        ('setup: categorías',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 1), (%L, %L, %L, 2)',
                'reservas', 'Reservas', owner_a, 'facturacion', 'Facturación', owner_a),
         'ok'),
        ('#1a ticket manual mínimo, con los valores por defecto',
         format('insert into public.tickets (source, from_name, from_email, subject, body, received_at, created_by) '
                || 'values (%L, %L, %L, %L, %L, now(), %L)',
                'manual_entry', 'Ana', 'ana@example.test', 'Asunto', 'Cuerpo', owner_a),
         'ok'),
        ('#1b ticket de correo con external_id',
         format('insert into public.tickets (source, external_id, from_name, from_email, subject, body, received_at) '
                || 'values (%L, %L, %L, %L, %L, %L, now())',
                'email', 'MAIL-001', 'Luis', 'luis@example.test', 'Consulta', 'Texto'),
         'ok'),
        ('#2a ticket de correo sin external_id (tickets_email_external_id)',
         '@''source'', ''email''', '23514'),
        ('#2b ticket manual sin created_by (tickets_manual_entry_created_by)',
         '@''created_by'', null::uuid', '23514'),
        ('#3a mismo (source, external_id) dos veces',
         '@''source'', ''email'', ''external_id'', ''MAIL-001''', '23505'),
        ('#3b mismo external_id con otro source',
         '@''external_id'', ''MAIL-001''', 'ok'),
        ('#3c otro ticket manual con external_id nulo',
         '@''subject'', ''Otro asunto''', 'ok'),
        ('#4a from_name vacío', '@''from_name'', ''''', '23514'),
        ('#4b from_name de 121 caracteres', '@''from_name'', repeat(''a'', 121)', '23514'),
        ('#4c from_name de 1 carácter', '@''from_name'', ''A''', 'ok'),
        ('#4d from_name de 120 caracteres con tildes', '@''from_name'', rpad(''Lucía'', 120, ''á'')', 'ok'),
        ('#5a from_email sin @', '@''from_email'', ''ana.example.test''', '23514'),
        ('#5b from_email de 255 caracteres', '@''from_email'', repeat(''a'', 242) || ''@example.test''', '23514'),
        ('#5c from_email sin punto en el dominio', '@''from_email'', ''ana@example''', '23514'),
        ('#5d from_email de 254 caracteres con formato válido',
         '@''from_email'', repeat(''a'', 241) || ''@example.test''', 'ok'),
        ('#6a subject vacío', '@''subject'', ''''', '23514'),
        ('#6b subject de 201 caracteres', '@''subject'', repeat(''a'', 201)', '23514'),
        ('#6c subject de 200 caracteres', '@''subject'', repeat(''a'', 200)', 'ok'),
        ('#7a body vacío', '@''body'', ''''', '23514'),
        ('#7b body de 10001 caracteres', '@''body'', repeat(''a'', 10001)', '23514'),
        ('#7c body de 10000 caracteres', '@''body'', repeat(''a'', 10000)', 'ok'),
        ('#8a source nulo', '@''source'', null::text', '23502'),
        ('#8b from_name nulo', '@''from_name'', null::text', '23502'),
        ('#8c from_email nulo', '@''from_email'', null::text', '23502'),
        ('#8d subject nulo', '@''subject'', null::text', '23502'),
        ('#8e body nulo', '@''body'', null::text', '23502'),
        ('#8f received_at nulo', '@''received_at'', null::timestamptz', '23502'),
        ('#9 clasificado por el LLM con todos los campos', '@' || llm_kv, 'ok'),
        ('#10a clasificado sin category_code', '@' || llm_kv || ', ''category_code'', null::text', '23514'),
        ('#10b clasificado sin assignee_id', '@' || llm_kv || ', ''assignee_id'', null::uuid', '23514'),
        ('#10c clasificado sin status', '@' || llm_kv || ', ''status'', null::text', '23514'),
        ('#10d clasificado sin classification_source', '@' || llm_kv || ', ''classification_source'', null::text', '23514'),
        ('#11a pending con category_code', '@''category_code'', ''reservas''', '23514'),
        ('#11b pending con assignee_id', format('@''assignee_id'', %L::uuid', owner_b), '23514'),
        ('#11c pending con status', '@''status'', ''new''', '23514'),
        ('#11d pending con classification_source', '@''classification_source'', ''llm''', '23514'),
        ('#11e pending con model_category_code', '@''model_category_code'', ''reservas''', '23514'),
        ('#11f pending con model_confidence', '@''model_confidence'', 0.5', '23514'),
        ('#11g pending con model_reason', '@''model_reason'', ''Motivo''', '23514'),
        ('#11h pending con reviewed_at', '@''reviewed_at'', now()', '23514'),
        ('#11i pending con reassigned_unseen', '@''reassigned_unseen'', true', '23514'),
        ('#11j failed con category_code', '@''classification_status'', ''failed'', ''category_code'', ''reservas''', '23514'),
        ('#12 failed con last_classification_error y 3 intentos',
         '@''classification_status'', ''failed'', ''last_classification_error'', ''LLM_TIMEOUT: tiempo agotado'', '
         || '''classification_attempts'', 3',
         'ok'),
        ('#13a origen llm sin model_category_code', '@' || llm_kv || ', ''model_category_code'', null::text', '23514'),
        ('#13b origen llm sin model_confidence', '@' || llm_kv || ', ''model_confidence'', null::numeric', '23514'),
        ('#13c origen llm sin model_reason', '@' || llm_kv || ', ''model_reason'', null::text', '23514'),
        ('#13d origen llm sin model_id', '@' || llm_kv || ', ''model_id'', null::text', '23514'),
        ('#13e origen llm sin prompt_version', '@' || llm_kv || ', ''prompt_version'', null::text', '23514'),
        ('#13f origen llm sin classified_at', '@' || llm_kv || ', ''classified_at'', null::timestamptz', '23514'),
        ('#14a asignación manual sin datos del modelo', '@' || manual_kv, 'ok'),
        ('#14b asignación manual con model_category_code',
         '@' || manual_kv || ', ''model_category_code'', ''reservas''', '23514'),
        ('#14c asignación manual con model_confidence', '@' || manual_kv || ', ''model_confidence'', 0.5', '23514'),
        ('#14d asignación manual con model_reason', '@' || manual_kv || ', ''model_reason'', ''Motivo''', '23514'),
        ('#15a model_confidence de 0', '@' || llm_kv || ', ''model_confidence'', 0', 'ok'),
        ('#15b model_confidence de 1', '@' || llm_kv || ', ''model_confidence'', 1', 'ok'),
        ('#15c model_confidence de 1.5 (tickets_confidence_range)', '@' || llm_kv || ', ''model_confidence'', 1.5', '23514'),
        ('#15d model_confidence de -0.1', '@' || llm_kv || ', ''model_confidence'', -0.1', '23514'),
        ('#15e model_confidence de 10 (no cabe en numeric(4,3))', '@' || llm_kv || ', ''model_confidence'', 10', '22003'),
        ('#16a model_reason vacío', '@' || llm_kv || ', ''model_reason'', ''''', '23514'),
        ('#16b model_reason de 501 caracteres', '@' || llm_kv || ', ''model_reason'', repeat(''a'', 501)', '23514'),
        ('#16c model_reason de 500 caracteres', '@' || llm_kv || ', ''model_reason'', repeat(''a'', 500)', 'ok'),
        ('#17a last_classification_error de 501 caracteres',
         '@''classification_status'', ''failed'', ''last_classification_error'', repeat(''a'', 501)', '23514'),
        ('#17b classification_attempts de -1', '@''classification_attempts'', -1', '23514'),
        ('#18a reviewed_by sin reviewed_at',
         format('@''reviewed_by'', %L::uuid', owner_a), '23514'),
        ('#18b reviewed_at sin reviewed_by', '@' || llm_kv || ', ''reviewed_at'', now()', '23514'),
        ('#18c reviewed_by y reviewed_at',
         format('@%s, ''reviewed_by'', %L::uuid, ''reviewed_at'', now()', llm_kv, owner_a), 'ok'),
        ('#19a created_by que no existe en profiles', format('@''created_by'', %L::uuid', missing_user), '23503'),
        ('#19b assignee_id que no existe en profiles',
         format('@%s, ''assignee_id'', %L::uuid', llm_kv, missing_user), '23503'),
        ('#19c reviewed_by que no existe en profiles',
         format('@%s, ''reviewed_by'', %L::uuid, ''reviewed_at'', now()', llm_kv, missing_user), '23503'),
        ('#19d category_code que no existe en categories', '@' || llm_kv || ', ''category_code'', ''no_existe''', '23503'),
        ('#19e model_category_code que no existe en categories',
         '@' || llm_kv || ', ''model_category_code'', ''no_existe''', '23503'),
        ('#20a status fuera del tipo', '@' || llm_kv || ', ''status'', ''inventado''', '22P02'),
        ('#20b classification_status fuera del tipo', '@''classification_status'', ''inventado''', '22P02'),
        ('#21 borrar un perfil que es responsable de un ticket',
         format('delete from public.profiles where id = %L', owner_b), '23503')
      ) as cases(label, statement, expected)
    loop
      statement := test_case.statement;
      if left(statement, 1) = '@' then
        statement := format(insert_sql, base_obj || ' || jsonb_build_object(' || substr(statement, 2) || ')');
      end if;
      begin
        execute statement;
        got := 'ok';
      exception when others then
        got := sqlstate;
      end;
      if got <> test_case.expected then
        failures := failures || format('%s: esperado %s, obtenido %s', test_case.label, test_case.expected, got);
      end if;
    end loop;

    -- #1: valores por defecto de las columnas no indicadas.
    begin
      select * into defaults_row from public.tickets where external_id = 'MAIL-001' and source = 'email';
      if defaults_row.classification_status is distinct from 'pending'
         or defaults_row.classification_attempts is distinct from 0
         or defaults_row.reassigned_unseen is distinct from false
         or defaults_row.id is null or defaults_row.created_at is null or defaults_row.updated_at is null then
        failures := failures || '#1 los valores por defecto no son pending, 0, false, id, created_at y updated_at'::text;
      end if;
    exception when others then
      failures := failures || format('#1 comprobación de valores por defecto: error %s', sqlstate);
    end;

    raise exception using errcode = 'P0001', message = 'at41-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'at41-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'AT-41 restricciones de tickets: %', array_to_string(failures, ' | ');
  end if;
end
$$;
