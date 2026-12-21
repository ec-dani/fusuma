-- AT-41 (T2-03, CA-8): restricciones de profiles y categories (DATA_MODEL §3.1, §3.2, RN-02).
-- Un solo bloque DO, porque `supabase db query` no admite varias sentencias. Cada caso se ejecuta
-- en su propio subbloque y se compara el SQLSTATE obtenido con el esperado ('ok' si debe pasar).
-- Todo lo insertado se deshace al final con una excepción controlada; el bloque solo falla, con la
-- lista de discrepancias, si algún caso no da lo esperado.
do $$
declare
  owner_user constant uuid := '00000000-0000-4000-8000-000000000001';
  cascade_user constant uuid := '00000000-0000-4000-8000-000000000002';
  spare_user constant uuid := '00000000-0000-4000-8000-000000000003';
  missing_user constant uuid := '00000000-0000-4000-8000-000000000009';
  test_case record;
  got text;
  failures text[] := '{}';
begin
  begin
    for test_case in
      select * from (values
        ('setup: usuarios de prueba en auth.users',
         format('insert into auth.users (id, email) values (%L, %L), (%L, %L), (%L, %L)',
                owner_user, 'at41-owner@example.test', cascade_user, 'at41-cascade@example.test',
                spare_user, 'at41-spare@example.test'),
         'ok'),
        ('#1 perfil con nombre de 1 carácter',
         format('insert into public.profiles (id, full_name, role) values (%L, %L, %L)', owner_user, 'A', 'owner'),
         'ok'),
        ('#2 perfil con nombre de 120 caracteres con tildes',
         format('insert into public.profiles (id, full_name, role) values (%L, rpad(%L, 120, %L), %L)',
                cascade_user, 'Lucía Ferrer', 'á', 'owner'),
         'ok'),
        ('#3 perfil con nombre vacío',
         format('insert into public.profiles (id, full_name, role) values (%L, %L, %L)', spare_user, '', 'owner'),
         '23514'),
        ('#4 perfil con nombre de 121 caracteres',
         format('insert into public.profiles (id, full_name, role) values (%L, repeat(%L, 121), %L)', spare_user, 'a', 'owner'),
         '23514'),
        ('#5 perfil con nombre nulo',
         format('insert into public.profiles (id, full_name, role) values (%L, null, %L)', spare_user, 'owner'),
         '23502'),
        ('#6 perfil con rol nulo',
         format('insert into public.profiles (id, full_name, role) values (%L, %L, null)', spare_user, 'Sin rol'),
         '23502'),
        ('#7 perfil con rol fuera del enum',
         format('insert into public.profiles (id, full_name, role) values (%L, %L, %L)', spare_user, 'Raro', 'superuser'),
         '22P02'),
        ('#8 perfil de un usuario que no existe en auth.users',
         format('insert into public.profiles (id, full_name, role) values (%L, %L, %L)', missing_user, 'Fantasma', 'owner'),
         '23503'),
        ('#9 perfil duplicado',
         format('insert into public.profiles (id, full_name, role) values (%L, %L, %L)', owner_user, 'Otra vez', 'admin'),
         '23505'),
        ('#11 categoría válida',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 1)',
                'reservas', 'Reservas y modificaciones', owner_user),
         'ok'),
        ('#12a categoría con código vacío',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 2)', '', 'Vacío', owner_user),
         '23514'),
        ('#12b categoría con código en mayúscula',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 2)', 'Reservas', 'Mayúscula', owner_user),
         '23514'),
        ('#12c categoría con código con guion',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 2)', 're-servas', 'Guion', owner_user),
         '23514'),
        ('#13a categoría con nombre repetido',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 2)',
                'facturacion', 'Reservas y modificaciones', owner_user),
         '23505'),
        ('#13b categoría con orden repetido',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 1)',
                'facturacion', 'Facturación y pagos', owner_user),
         '23505'),
        ('#14a categoría con nombre nulo',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, null, %L, 2)', 'facturacion', owner_user),
         '23502'),
        ('#14b categoría sin responsable',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, null, 2)', 'facturacion', 'Facturación y pagos'),
         '23502'),
        ('#14c categoría con orden nulo',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, null)',
                'facturacion', 'Facturación y pagos', owner_user),
         '23502'),
        ('#15 categoría con responsable que no existe en profiles',
         format('insert into public.categories (code, name, owner_id, sort_order) values (%L, %L, %L, 2)',
                'facturacion', 'Facturación y pagos', spare_user),
         '23503'),
        ('#16 borrar un perfil responsable de una categoría',
         format('delete from public.profiles where id = %L', owner_user),
         '23503'),
        ('#17 borrar de auth.users un usuario con perfil y sin categorías',
         format('delete from auth.users where id = %L', cascade_user),
         'ok')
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

    -- #10: created_at toma now() si no se indica.
    begin
      if not exists (select 1 from public.profiles where id = owner_user and created_at is not null) then
        failures := failures || '#10 perfil sin created_at explícito: no toma now()'::text;
      end if;
    exception when others then
      failures := failures || format('#10 perfil sin created_at explícito: error %s', sqlstate);
    end;

    -- #17: el perfil del usuario borrado desaparece (ON DELETE CASCADE).
    begin
      if exists (select 1 from public.profiles where id = cascade_user) then
        failures := failures || '#17 el perfil sigue existiendo tras borrar el usuario'::text;
      end if;
    exception when others then
      failures := failures || format('#17 comprobación del perfil borrado: error %s', sqlstate);
    end;

    raise exception using errcode = 'P0001', message = 'at41-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'at41-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'AT-41 restricciones de profiles y categories: %', array_to_string(failures, ' | ');
  end if;
end
$$;
