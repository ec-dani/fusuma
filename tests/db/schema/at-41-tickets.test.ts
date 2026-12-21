// Migración de tickets (T2-04, CA-1 a CA-5). Contra la base local recreada con `supabase db reset`:
// catálogo, restricciones, índices y casos de comportamiento (at-41-tickets.sql).
// Se lanza con `node --test --test-concurrency=1 tests/db/schema/at-41-tickets.test.ts`.
// Primera versión de AT-41 y AT-13; T2-10 las pasa al proyecto db de Vitest.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  columns,
  constraintDefinition,
  constraints,
  indexes,
  resetDatabase,
  runSqlFile,
} from "./stack.ts";

const CONSTRAINT_CASES_SQL = fileURLToPath(
  new URL("./at-41-tickets.sql", import.meta.url),
);
const IMMUTABLE_CASES_SQL = fileURLToPath(
  new URL("./at-13-tickets-immutable.sql", import.meta.url),
);

before(() => resetDatabase());

test("AT-41 tickets tiene las 27 columnas de DATA_MODEL §3.3", () => {
  assert.deepEqual(columns("tickets"), [
    {
      column_name: "id",
      udt_name: "uuid",
      is_nullable: "NO",
      column_default: "gen_random_uuid()",
    },
    {
      column_name: "source",
      udt_name: "ticket_source",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "external_id",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "from_name",
      udt_name: "text",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "from_email",
      udt_name: "text",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "subject",
      udt_name: "text",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "body",
      udt_name: "text",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "received_at",
      udt_name: "timestamptz",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "created_by",
      udt_name: "uuid",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "classification_status",
      udt_name: "classification_status",
      is_nullable: "NO",
      column_default: "'pending'::classification_status",
    },
    {
      column_name: "classification_source",
      udt_name: "classification_source",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "category_code",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "assignee_id",
      udt_name: "uuid",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "status",
      udt_name: "ticket_status",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "model_category_code",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "model_confidence",
      udt_name: "numeric",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "model_reason",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "model_id",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "prompt_version",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "classified_at",
      udt_name: "timestamptz",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "classification_attempts",
      udt_name: "int2",
      is_nullable: "NO",
      column_default: "0",
    },
    {
      column_name: "last_classification_error",
      udt_name: "text",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "reviewed_by",
      udt_name: "uuid",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "reviewed_at",
      udt_name: "timestamptz",
      is_nullable: "YES",
      column_default: null,
    },
    {
      column_name: "reassigned_unseen",
      udt_name: "bool",
      is_nullable: "NO",
      column_default: "false",
    },
    {
      column_name: "created_at",
      udt_name: "timestamptz",
      is_nullable: "NO",
      column_default: "now()",
    },
    {
      column_name: "updated_at",
      udt_name: "timestamptz",
      is_nullable: "NO",
      column_default: "now()",
    },
  ]);
});

test("AT-41 tickets tiene la PK, la restricción única, las cinco FK y los 15 CHECK con nombre", () => {
  const found = constraints("tickets");
  assert.equal(
    constraintDefinition(found, "tickets_pkey", "p"),
    "PRIMARY KEY (id)",
  );
  assert.equal(
    constraintDefinition(found, "tickets_source_external_id_key", "u"),
    "UNIQUE (source, external_id)",
  );
  for (const [column, target] of [
    ["created_by", "profiles(id)"],
    ["assignee_id", "profiles(id)"],
    ["reviewed_by", "profiles(id)"],
    ["category_code", "categories(code)"],
    ["model_category_code", "categories(code)"],
  ] as const) {
    assert.match(
      constraintDefinition(found, `tickets_${column}_fkey`, "f"),
      new RegExp(
        `^FOREIGN KEY \\(${column}\\) REFERENCES (public\\.)?${target.replace(/[()]/g, "\\$&")}$`,
      ),
    );
  }
  const checks = [
    "tickets_email_external_id",
    "tickets_manual_entry_created_by",
    "tickets_classified_complete",
    "tickets_unclassified_empty",
    "tickets_llm_complete",
    "tickets_manual_assignment_no_model",
    "tickets_confidence_range",
    "tickets_review_pair",
    "tickets_from_name_length",
    "tickets_from_email_format",
    "tickets_subject_length",
    "tickets_body_length",
    "tickets_model_reason_length",
    "tickets_last_classification_error_length",
    "tickets_classification_attempts_nonneg",
  ];
  for (const name of checks) constraintDefinition(found, name, "c");
  assert.equal(
    found.size,
    2 + 5 + checks.length,
    `restricciones inesperadas en tickets: ${[...found.keys()].join(", ")}`,
  );
});

test("AT-41 tickets tiene exactamente la PK y los tres índices de DATA_MODEL §3.3", () => {
  const found = indexes("tickets");
  assert.deepEqual([...found.keys()].sort(), [
    "tickets_board_idx",
    "tickets_pkey",
    "tickets_received_idx",
    "tickets_source_external_id_key",
  ]);
  assert.match(
    String(found.get("tickets_board_idx")),
    /\(assignee_id, status\)/,
  );
  assert.match(
    String(found.get("tickets_received_idx")),
    /\(received_at DESC\)/,
  );
});

test("AT-41 cada restricción de tickets acepta y rechaza lo que dice DATA_MODEL", () => {
  runSqlFile(CONSTRAINT_CASES_SQL);
});

test("AT-13 los triggers de tickets rechazan cambiar lo inmutable y mantienen updated_at", () => {
  runSqlFile(IMMUTABLE_CASES_SQL);
});
