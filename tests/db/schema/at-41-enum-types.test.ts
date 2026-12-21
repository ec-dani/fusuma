// Migración de tipos enumerados (T2-02, CA-5). Ejecuta at-41-enum-types.sql contra la base local
// recreada con `supabase db reset`. Se lanza con `node --test tests/db/schema/at-41-enum-types.test.ts`.
// Primera versión de AT-41; T2-08 o T2-10 la pasan al proyecto db de Vitest.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SQL_FILE = fileURLToPath(
  new URL("./at-41-enum-types.sql", import.meta.url),
);

// DATA_MODEL §2, en el mismo orden.
const EXPECTED_ENUM_TYPES = {
  user_role: ["admin", "owner"],
  ticket_source: ["email", "manual_entry"],
  classification_status: ["pending", "classified", "failed"],
  classification_source: ["llm", "manual_assignment"],
  ticket_status: ["new", "in_progress", "waiting_customer", "resolved"],
  ticket_event_type: [
    "created",
    "classified",
    "classification_failed",
    "category_assigned",
    "category_corrected",
    "classification_confirmed",
    "status_changed",
  ],
  resolved_correction_action: [
    "keep_resolved",
    "reopen_in_progress",
    "reopen_new",
  ],
};

type RunResult = { status: number | null; stdout: string; stderr: string };

function run(args: string[]): RunResult {
  const result = spawnSync("supabase", args, { encoding: "utf8" });
  if (result.error) throw result.error;
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

function queryFile(path: string): Record<string, unknown>[] {
  const result = run([
    "db",
    "query",
    "-f",
    path,
    "--agent",
    "no",
    "-o",
    "json",
  ]);
  assert.equal(
    result.status,
    0,
    `db query falló: ${result.stdout}\n${result.stderr}`,
  );
  const rows: unknown = JSON.parse(result.stdout);
  assert.ok(
    Array.isArray(rows),
    `salida inesperada de db query: ${result.stdout}`,
  );
  return rows;
}

before(() => {
  if (run(["status", "-o", "json"]).status !== 0) {
    const start = run(["start"]);
    assert.equal(start.status, 0, `supabase start falló: ${start.stderr}`);
  }
  const reset = run(["db", "reset"]);
  assert.equal(reset.status, 0, `supabase db reset falló: ${reset.stderr}`);
});

test("AT-41 los siete tipos enumerados de DATA_MODEL §2 existen con sus valores en orden", () => {
  const [row] = queryFile(SQL_FILE);
  assert.deepEqual(row?.enum_types, EXPECTED_ENUM_TYPES);
});
