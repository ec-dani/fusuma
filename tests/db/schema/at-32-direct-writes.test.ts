// Escritura directa denegada por privilegios (T2-06, CA-16). Contra la base local recreada con
// `supabase db reset`. Primera versión de AT-32 y AT-35; T2-10 las pasa al proyecto db de Vitest.
// Se lanza con `node --test --test-concurrency=1 tests/db/schema/at-32-direct-writes.test.ts`.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { query, resetDatabase, runSqlFile } from "./stack.ts";

const DIRECT_WRITES_SQL = fileURLToPath(
  new URL("./at-32-direct-writes.sql", import.meta.url),
);

before(() => resetDatabase());

test("AT-32 anon y authenticated reciben 42501 al escribir directamente y anon al leer", () => {
  runSqlFile(DIRECT_WRITES_SQL);
});

test("AT-35 authenticated no puede insertar, actualizar ni borrar eventos", () => {
  const [row] = query(
    `select has_table_privilege('authenticated', 'public.ticket_events', 'INSERT') as can_insert,
            has_table_privilege('authenticated', 'public.ticket_events', 'UPDATE') as can_update,
            has_table_privilege('authenticated', 'public.ticket_events', 'DELETE') as can_delete`,
  );
  assert.deepEqual(row, {
    can_insert: false,
    can_update: false,
    can_delete: false,
  });
});
