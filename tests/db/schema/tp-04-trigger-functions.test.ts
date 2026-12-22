// TP-04 (T2-04, CA-18): las funciones de trigger de public están endurecidas (DD-9, DA-7).
// `search_path` vacío, sin SECURITY DEFINER y sin EXECUTE para PUBLIC, anon ni authenticated.
// Cada tarea que crea una función de trigger añade su nombre a la lista esperada. Las funciones de
// sistema (`SECURITY DEFINER`, solo `service_role`) no son de trigger: las cubren `tp-04-catalog` y AT-32.
import { test } from "vitest";
import assert from "node:assert/strict";
import { query } from "../harness/sql";

const EXPECTED_FUNCTIONS = [
  "ticket_events_append_only",
  "tickets_guard_immutable",
  "tickets_set_updated_at",
];

test("TP-04 las funciones de trigger de public tienen search_path vacío y EXECUTE cerrado", () => {
  const rows = query(
    `select p.proname,
            p.prosecdef,
            coalesce(p.proconfig, '{}') as proconfig,
            exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                     where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public_execute,
            has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
            has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute
       from pg_catalog.pg_proc p
       join pg_catalog.pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.prorettype = 'pg_catalog.trigger'::regtype
        and not exists (select 1 from pg_catalog.pg_depend d where d.objid = p.oid and d.deptype = 'e')
      order by p.proname`,
  );
  assert.deepEqual(
    rows.map((row) => row.proname),
    EXPECTED_FUNCTIONS,
  );
  for (const row of rows) {
    assert.equal(
      row.prosecdef,
      false,
      `${row.proname} no debe ser SECURITY DEFINER (DD-9)`,
    );
    assert.ok(
      (row.proconfig as string[]).includes('search_path=""'),
      `${row.proname} sin search_path vacío: ${JSON.stringify(row.proconfig)}`,
    );
    assert.equal(
      row.public_execute,
      false,
      `${row.proname} tiene EXECUTE para PUBLIC`,
    );
    assert.equal(
      row.anon_execute,
      false,
      `${row.proname} tiene EXECUTE para anon`,
    );
    assert.equal(
      row.authenticated_execute,
      false,
      `${row.proname} tiene EXECUTE para authenticated`,
    );
  }
});
