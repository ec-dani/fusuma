-- TP-04 (T2-06, CA-14): lo que se crea a partir de ahora en public y en private nace sin privilegios
-- para anon, authenticated ni PUBLIC (DD-7, DA-3 de T2-04). Un solo bloque DO: crea una tabla, una
-- secuencia y una función en public y una función en private con el rol que ejecuta las migraciones
-- y comprueba sus privilegios. Todo se deshace al final con una excepción controlada.
do $$
declare
  privilege_name text;
  role_name text;
  failures text[] := '{}';
  function_oid oid;
begin
  begin
    create table public.tp04_probe (id integer);
    create sequence public.tp04_probe_seq;
    create function public.tp04_probe_fn() returns integer language sql as 'select 1';
    create function private.tp04_probe_fn() returns integer language sql as 'select 1';

    foreach role_name in array array['anon', 'authenticated'] loop
      foreach privilege_name in array array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'] loop
        if has_table_privilege(role_name, 'public.tp04_probe', privilege_name) then
          failures := failures || format('tabla nueva: %s tiene %s', role_name, privilege_name);
        end if;
      end loop;
      foreach privilege_name in array array['USAGE', 'SELECT', 'UPDATE'] loop
        if has_sequence_privilege(role_name, 'public.tp04_probe_seq', privilege_name) then
          failures := failures || format('secuencia nueva: %s tiene %s', role_name, privilege_name);
        end if;
      end loop;
      if has_function_privilege(role_name, 'public.tp04_probe_fn()', 'EXECUTE') then
        failures := failures || format('función nueva de public: %s tiene EXECUTE', role_name);
      end if;
      if has_function_privilege(role_name, 'private.tp04_probe_fn()', 'EXECUTE') then
        failures := failures || format('función nueva de private: %s tiene EXECUTE', role_name);
      end if;
    end loop;

    for function_oid in
      select p.oid from pg_catalog.pg_proc p
        join pg_catalog.pg_namespace n on n.oid = p.pronamespace
       where p.proname = 'tp04_probe_fn' and n.nspname in ('public', 'private')
    loop
      if exists (
        select 1 from aclexplode(coalesce((select proacl from pg_catalog.pg_proc where oid = function_oid),
                                          acldefault('f', (select proowner from pg_catalog.pg_proc where oid = function_oid)))) a
         where a.grantee = 0 and a.privilege_type = 'EXECUTE'
      ) then
        failures := failures || format('función nueva %s: PUBLIC tiene EXECUTE', function_oid::regprocedure);
      end if;
    end loop;

    raise exception using errcode = 'P0001', message = 'tp04-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'tp04-rollback' then
      raise;
    end if;
  end;

  if cardinality(failures) > 0 then
    raise exception 'TP-04 privilegios por defecto (creado por %): %', current_user, array_to_string(failures, ' | ');
  end if;
end
$$;
