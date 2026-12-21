// Migración de ticket_events (T2-05, CA-6 a CA-9). Contra la base local recreada con
// `supabase db reset`: catálogo, restricciones, índice, casos de comportamiento
// (at-41-ticket-events.sql) y solo-inserción (at-35-events-append-only.sql).
// Se lanza con `node --test --test-concurrency=1 tests/db/schema/at-41-ticket-events.test.ts`.
// Primera versión de AT-41 y AT-35; T2-10 las pasa al proyecto db de Vitest.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  columns,
  constraintDefinition,
  constraints,
  indexes,
  query,
  resetDatabase,
  runSqlFile,
} from "./stack.ts";

const CONSTRAINT_CASES_SQL = fileURLToPath(
  new URL("./at-41-ticket-events.sql", import.meta.url),
);
const APPEND_ONLY_SQL = fileURLToPath(
  new URL("./at-35-events-append-only.sql", import.meta.url),
);

before(() => resetDatabase());

test("AT-41 ticket_events tiene las columnas de DATA_MODEL §3.4", () => {
  assert.deepEqual(columns("ticket_events"), [
    {
      column_name: "id",
      udt_name: "int8",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "ticket_id",
      udt_name: "uuid",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "type",
      udt_name: "ticket_event_type",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "actor_id",
      udt_name: "uuid",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "from_status",
      udt_name: "ticket_status",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "to_status",
      udt_name: "ticket_status",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "from_category_code",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "to_category_code",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "from_assignee_id",
      udt_name: "uuid",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "to_assignee_id",
      udt_name: "uuid",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "details",
      udt_name: "jsonb",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "created_at",
      udt_name: "timestamptz",
      is_nullable: "NO",
      column_default: "now()",
    },
  ]);
  const identity = query(
    `select is_identity, identity_generation from information_schema.columns
      where table_schema = 'public' and table_name = 'ticket_events' and column_name = 'id'`,
  );
  assert.deepEqual(identity, [
    { is_identity: "YES", identity_generation: "ALWAYS" },
  ]);
});

test("AT-41 ticket_events tiene la PK, las FK de DATA_MODEL §3.4 y solo el índice (ticket_id, created_at)", () => {
  const found = constraints("ticket_events");
  assert.equal(
    constraintDefinition(found, "ticket_events_pkey", "p"),
    "PRIMARY KEY (id)",
  );
  assert.match(
    constraintDefinition(found, "ticket_events_ticket_id_fkey", "f"),
    /^FOREIGN KEY \(ticket_id\) REFERENCES (public\.)?tickets\(id\) ON DELETE RESTRICT$/,
  );
  for (const [column, target] of [
    ["actor_id", "profiles(id)"],
    ["from_assignee_id", "profiles(id)"],
    ["to_assignee_id", "profiles(id)"],
    ["from_category_code", "categories(code)"],
    ["to_category_code", "categories(code)"],
  ] as const) {
    assert.match(
      constraintDefinition(found, `ticket_events_${column}_fkey`, "f"),
      new RegExp(
        `^FOREIGN KEY \\(${column}\\) REFERENCES (public\\.)?${target.replace(/[()]/g, "\\$&")}$`,
      ),
    );
  }
  assert.equal(
    found.size,
    7,
    `restricciones inesperadas en ticket_events: ${[...found.keys()].join(", ")}`,
  );
  const found_indexes = indexes("ticket_events");
  assert.deepEqual([...found_indexes.keys()].sort(), [
    "ticket_events_pkey",
    "ticket_events_ticket_created_idx",
  ]);
  assert.match(
    String(found_indexes.get("ticket_events_ticket_created_idx")),
    /\(ticket_id, created_at\)/,
  );
});

test("AT-41 cada restricción de ticket_events acepta y rechaza lo que dice DATA_MODEL", () => {
  runSqlFile(CONSTRAINT_CASES_SQL);
});

test("AT-35 UPDATE y DELETE de un evento los rechaza el trigger, también con la clave secreta", () => {
  runSqlFile(APPEND_ONLY_SQL);
});

test("AT-35 anon, authenticated y service_role no tienen TRUNCATE sobre ticket_events", () => {
  const rows = query(
    `select r.rolname,
            has_table_privilege(r.rolname, 'public.ticket_events', 'TRUNCATE') as can_truncate
       from pg_catalog.pg_roles r
      where r.rolname in ('anon', 'authenticated', 'service_role')
      order by r.rolname`,
  );
  assert.deepEqual(rows, [
    { rolname: "anon", can_truncate: false },
    { rolname: "authenticated", can_truncate: false },
    { rolname: "service_role", can_truncate: false },
  ]);
});
