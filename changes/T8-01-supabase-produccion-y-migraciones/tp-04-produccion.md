# TP-04 contra producción · consultas de solo lectura

> Cambio `T8-01` (T8-01 y T8-02). Lo ejecuta Dani desde su máquina (DP-16); el agente no se conecta a producción. Todas las consultas son `select` sobre el catálogo: no crean ni modifican nada. Son las mismas que las pruebas `TP-04` del repositorio (`tests/db/harness/catalog.ts`, `tests/db/schema/tp-04-*.test.ts`), adaptadas para devolver filas legibles. El resultado esperado es el que dio la base local recreada desde las nueve migraciones.

## Cómo ejecutarlas

Con el proyecto enlazado, una consulta por llamada (la CLI solo admite una sentencia por llamada):

```powershell
supabase db query --remote -o json "<consulta>"
```

También valen en el editor SQL del panel de Supabase: solo leen. Si el panel o la CLI piden confirmar un cambio, no es una consulta de este documento: para.

Pega cada salida tal cual en la evidencia, **sin la clave, el ref de la base ni ningún correo** (en este documento no aparece ninguno).

## Si algo no coincide

No lo corrijas desde el panel. Para y avisa: la corrección es una migración nueva en `main` (DEPLOYMENT_PLAN §4.3, regla de la ficha de T8-02: nada creado desde el panel).

## Consultas y resultado esperado

Las filas pueden salir con las claves en otro orden; lo que cuenta son los valores.

### Q1 · RLS activado en todo lo expuesto de `public`

```sql
select c.relname as objeto, c.relkind::text as tipo, c.relrowsecurity as rls_activado, c.relforcerowsecurity as rls_forzado, coalesce((select option_value from pg_catalog.pg_options_to_table(c.reloptions) where option_name = 'security_invoker'), 'no') as security_invoker from pg_catalog.pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f') order by c.relname
```

Esperado, cinco objetos: `categories`, `profiles`, `ticket_events` y `tickets` son tablas (`r`) con `rls_activado = true`; `ticket_summary` es una vista (`v`) con `rls_activado = false` y `security_invoker = true` (la vista aplica el RLS de quien consulta). Ninguna otra fila. Una tabla con `rls_activado = false` o una vista sin `security_invoker = true` es un fallo.

### Q2 · Políticas

```sql
select tablename, policyname, permissive, roles::text as roles, cmd, qual, with_check from pg_catalog.pg_policies where schemaname = 'public' order by tablename, policyname
```

Esperado, exactamente cuatro, todas `SELECT`, `PERMISSIVE`, solo para `{authenticated}` y con `with_check` nulo:

- `categories_select_authenticated` en `categories`: `qual = true`.
- `profiles_select_authenticated` en `profiles`: `qual = true`.
- `ticket_events_select_via_ticket` en `ticket_events`: `EXISTS` sobre `tickets` por `ticket_id`.
- `tickets_select_own_or_admin` en `tickets`: `private.is_admin() OR assignee_id = auth.uid()`.

Cualquier política de escritura (`INSERT`, `UPDATE`, `DELETE`, `ALL`) es un fallo.

### Q3 · Privilegios de tabla de `anon` y `authenticated`

```sql
select c.relname as objeto, array_remove(array[case when has_table_privilege('anon', c.oid, 'SELECT') then 'SELECT' end, case when has_table_privilege('anon', c.oid, 'INSERT') then 'INSERT' end, case when has_table_privilege('anon', c.oid, 'UPDATE') then 'UPDATE' end, case when has_table_privilege('anon', c.oid, 'DELETE') then 'DELETE' end, case when has_table_privilege('anon', c.oid, 'TRUNCATE') then 'TRUNCATE' end, case when has_table_privilege('anon', c.oid, 'REFERENCES') then 'REFERENCES' end, case when has_table_privilege('anon', c.oid, 'TRIGGER') then 'TRIGGER' end], null) as anon, array_remove(array[case when has_table_privilege('authenticated', c.oid, 'SELECT') then 'SELECT' end, case when has_table_privilege('authenticated', c.oid, 'INSERT') then 'INSERT' end, case when has_table_privilege('authenticated', c.oid, 'UPDATE') then 'UPDATE' end, case when has_table_privilege('authenticated', c.oid, 'DELETE') then 'DELETE' end, case when has_table_privilege('authenticated', c.oid, 'TRUNCATE') then 'TRUNCATE' end, case when has_table_privilege('authenticated', c.oid, 'REFERENCES') then 'REFERENCES' end, case when has_table_privilege('authenticated', c.oid, 'TRIGGER') then 'TRIGGER' end], null) as authenticated from pg_catalog.pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f') order by c.relname
```

Esperado, para los cinco objetos: `anon = []` y `authenticated = ["SELECT"]`. Cualquier otro privilegio es un fallo.

### Q4 · Funciones de `public` y `private`

```sql
select n.nspname as esquema, p.proname as funcion, p.prosecdef as security_definer, coalesce(p.proconfig, '{}'::text[]) as config, exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE') as execute_public, has_function_privilege('anon', p.oid, 'EXECUTE') as execute_anon, has_function_privilege('authenticated', p.oid, 'EXECUTE') as execute_authenticated, has_function_privilege('service_role', p.oid, 'EXECUTE') as execute_service_role from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') order by 1, 2
```

Esperado, 11 funciones, todas con `config = ["search_path=\"\""]` y `execute_public = false` y `execute_anon = false`:

| Función | `security_definer` | `execute_authenticated` | `execute_service_role` |
| --- | --- | --- | --- |
| `private.is_admin` | true | **true** | false |
| `public.apply_ticket_classification` | true | false | true |
| `public.correct_ticket_category` | true | **true** | true |
| `public.create_manual_ticket` | true | **true** | true |
| `public.import_email_tickets` | true | false | true |
| `public.mark_ticket_seen` | true | **true** | true |
| `public.move_ticket` | true | **true** | true |
| `public.record_classification_failure` | true | false | true |
| `public.ticket_events_append_only` (trigger) | false | false | true |
| `public.tickets_guard_immutable` (trigger) | false | false | true |
| `public.tickets_set_updated_at` (trigger) | false | false | true |

Solo las tres funciones de trigger pueden no ser `SECURITY DEFINER`. Un `execute_public` o `execute_anon` a `true`, una función sin `search_path` vacío, o una función de usuario con `execute_authenticated = false` son un fallo. El valor de `execute_service_role` es informativo.

### Q5 · Acceso a los esquemas

```sql
select r.role as rol, has_schema_privilege(r.role, 'public', 'USAGE') as usage_public, has_schema_privilege(r.role, 'public', 'CREATE') as create_public, has_schema_privilege(r.role, 'private', 'USAGE') as usage_private, has_schema_privilege(r.role, 'private', 'CREATE') as create_private from (values ('anon'), ('authenticated'), ('service_role')) as r(role)
```

Esperado:

| rol | `usage_public` | `create_public` | `usage_private` | `create_private` |
| --- | --- | --- | --- | --- |
| `anon` | true | false | false | false |
| `authenticated` | true | false | **true** | false |
| `service_role` | true | false | false | false |

`authenticated` necesita `USAGE` en `private` para evaluar `private.is_admin()` en el RLS; nadie puede crear objetos en ninguno de los dos esquemas.

### Q6 · Privilegios por defecto de lo que se cree después

```sql
select pg_get_userbyid(d.defaclrole) as propietario, d.defaclnamespace::regnamespace::text as esquema, d.defaclobjtype::text as tipo, d.defaclacl::text as acl from pg_catalog.pg_default_acl d where d.defaclnamespace::regnamespace::text in ('public', 'private') order by 1, 2, 3
```

Esperado, seis filas. Para el propietario `postgres` (el rol de las migraciones) en `public`: la ACL de funciones (`f`), tablas (`r`) y secuencias (`S`) contiene solo `postgres` y `service_role`, sin `anon` ni `authenticated`. Para `supabase_admin` (lo crea la plataforma, no las migraciones) en `public` hay ACL con `anon` y `authenticated`; no afecta a lo que crean las migraciones. Es la comprobación que sustituye, en solo lectura, al bloque que en local crea objetos de prueba y los deshace: **ese bloque no se ejecuta en producción**.

### Q7 · Privilegios por columna

```sql
select c.relname as objeto, a.attname as columna from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid = a.attrelid where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v') and a.attnum > 0 and not a.attisdropped and (has_column_privilege('anon', c.oid, a.attnum, 'SELECT') <> has_table_privilege('anon', c.oid, 'SELECT') or has_column_privilege('authenticated', c.oid, a.attnum, 'SELECT') <> has_table_privilege('authenticated', c.oid, 'SELECT')) order by 1, 2
```

Esperado: ninguna fila (no hay privilegios concedidos columna a columna).

### Q8 · Migraciones aplicadas

```sql
select version from supabase_migrations.schema_migrations order by version
```

Esperado, nueve versiones, en este orden: `20261220120943`, `20261220121544`, `20261221092143`, `20261221100024`, `20261221102501`, `20261221220048`, `20261221220234`, `20261221231034`, `20261222025146`. Debe coincidir con `supabase migration list` (VER-04).

### Q9 · Versión y recuentos

```sql
select current_setting('server_version') as postgres, (select count(*) from pg_catalog.pg_tables where schemaname = 'public') as tablas_public, (select count(*) from pg_catalog.pg_proc p where p.pronamespace in ('public'::regnamespace, 'private'::regnamespace)) as funciones_public_private
```

Esperado: `postgres = 17.12`, `tablas_public = 4`, `funciones_public_private = 11`.

## Consultas añadidas tras la primera ejecución en producción

Producción devolvió una función de más (`public.rls_auto_enable`) y unos privilegios por defecto de `service_role` distintos de los de local. Estas dos consultas, también de solo lectura, los aclaran.

### Q10 · Privilegios de `service_role` sobre las tablas

```sql
select c.relname as objeto, array_remove(array[case when has_table_privilege('service_role', c.oid, 'SELECT') then 'SELECT' end, case when has_table_privilege('service_role', c.oid, 'INSERT') then 'INSERT' end, case when has_table_privilege('service_role', c.oid, 'UPDATE') then 'UPDATE' end, case when has_table_privilege('service_role', c.oid, 'DELETE') then 'DELETE' end, case when has_table_privilege('service_role', c.oid, 'TRUNCATE') then 'TRUNCATE' end], null) as service_role from pg_catalog.pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v') order by c.relname
```

Esperado en local: `service_role` puede `SELECT`, `INSERT`, `UPDATE` y `DELETE` en las cinco tablas y la vista (y `TRUNCATE` salvo en `ticket_events`). Importa porque el cliente de sistema lee `tickets` directamente (`src/server/tickets/system-tickets.ts`): si en producción `service_role` no tiene `SELECT` en `tickets`, la importación y el reintento fallarían.

### Q11 · La función `public.rls_auto_enable`

```sql
select p.proname as funcion, pg_catalog.format_type(p.prorettype, null) as devuelve, pg_get_userbyid(p.proowner) as propietario, p.prosecdef as security_definer, e.evtname as event_trigger, e.evtevent as evento, e.evtenabled::text as habilitado, exists (select 1 from pg_catalog.pg_depend d where d.objid = p.oid and d.deptype = 'e') as de_extension from pg_catalog.pg_proc p left join pg_catalog.pg_event_trigger e on e.evtfoid = p.oid where p.pronamespace = 'public'::regnamespace and p.proname = 'rls_auto_enable'
```

Esperado en local: ninguna fila (la función no existe en local). En producción debe ser una función de la plataforma: `devuelve = event_trigger`, propietario `postgres` o `supabase_admin`, con un event trigger asociado (`event_trigger` y `evento = ddl_command_end`) y `habilitado = O`. Si devuelve otro tipo o no tiene event trigger, no es de la plataforma y hay que revocar su `EXECUTE` con una migración.

## No incluido a propósito

- Los bloques `tp-04-default-privileges.sql` y `tp-04-is-admin.sql` del repositorio **no se ejecutan en producción**: crean tablas, funciones y usuarios de prueba y los deshacen con una excepción. Q6 y Q4 los sustituyen en solo lectura.
- Que `private` no esté entre los esquemas expuestos de la API de datos (`tp-04-privileges`): en local lo fija `supabase/config.toml` (`schemas = ["public", "graphql_public"]`) y en producción es un ajuste del panel (Settings, Data API, «Exposed schemas»). **Mira ese ajuste y anota qué esquemas aparecen**; el esperado es `public` y `graphql_public`, sin `private`.
