-- TP-04 (T2-06, CA-10): private.is_admin() devuelve true solo si auth.uid() es un perfil con rol
-- admin. Un solo bloque DO; cada caso se ejecuta como authenticated con sus claims JWT. Todo se
-- deshace al final con una excepción controlada.
do $$
declare
  admin_user constant uuid := '00000000-0000-4000-8000-0000000000a1';
  owner_user constant uuid := '00000000-0000-4000-8000-0000000000b2';
  unknown_user constant uuid := '00000000-0000-4000-8000-000000000009';
  test_case record;
  got text;
  failures text[] := '{}';
begin
  begin
    insert into auth.users (id, email)
      values (admin_user, 'tp04-admin@example.test'), (owner_user, 'tp04-owner@example.test');
    insert into public.profiles (id, full_name, role)
      values (admin_user, 'Administrador', 'admin'), (owner_user, 'Responsable', 'owner');

    for test_case in
      select * from (values
        ('administrador', format('{"sub": "%s", "role": "authenticated"}', admin_user), 'true'),
        ('responsable', format('{"sub": "%s", "role": "authenticated"}', owner_user), 'false'),
        ('usuario sin perfil', format('{"sub": "%s", "role": "authenticated"}', unknown_user), 'false'),
        ('sin claims', '', 'false')
      ) as cases(label, claims, expected)
    loop
      begin
        perform set_config('request.jwt.claims', test_case.claims, true);
        set local role authenticated;
        got := private.is_admin()::text;
      exception when others then
        got := 'error ' || sqlstate;
      end;
      reset role;
      if got <> test_case.expected then
        failures := failures || format('%s: esperado %s, obtenido %s', test_case.label, test_case.expected, got);
      end if;
    end loop;

    raise exception using errcode = 'P0001', message = 'tp04-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'tp04-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'TP-04 private.is_admin(): %', array_to_string(failures, ' | ');
  end if;
end
$$;
