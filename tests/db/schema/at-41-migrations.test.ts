// AT-41 (T2-04, CA-17): `supabase db reset` aplica exactamente las migraciones esperadas, en orden.
// Sustituye a la prueba «exactamente dos migraciones» de T2-01 (DD-8 de T2-04): cada tarea que crea
// una migración añade su nombre a esta lista antes de crearla.
import { test } from "vitest";
import assert from "node:assert/strict";
import { query } from "../harness/sql";

const EXPECTED_MIGRATIONS = [
  "enum_types",
  "profiles_categories",
  "tickets",
  "ticket_events",
  "private_rls",
  "classification_functions",
  "import_email_tickets",
  "ticket_summary",
  "user_functions",
  "service_role_table_privileges",
];

test("AT-41 db reset aplica exactamente las migraciones esperadas, en orden y con prefijo de fecha", () => {
  const migrations = query(
    "select version, name from supabase_migrations.schema_migrations order by version",
  );
  assert.deepEqual(
    migrations.map((row) => row.name),
    EXPECTED_MIGRATIONS,
  );
  for (const row of migrations) assert.match(String(row.version), /^\d{14}$/);
});
