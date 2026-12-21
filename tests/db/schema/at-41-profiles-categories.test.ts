// Migración de profiles y categories (T2-03, CA-6 a CA-10). Contra la base local recreada con
// `supabase db reset`: catálogo, restricciones (at-41-profiles-categories.sql), RLS y migraciones.
// Se lanza con `node --test tests/db/schema/at-41-profiles-categories.test.ts`.
// Primera versión de AT-41 y TP-04; T2-08 o T2-10 las pasan al proyecto db de Vitest.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CONSTRAINT_CASES_SQL = fileURLToPath(
  new URL("./at-41-profiles-categories.sql", import.meta.url),
);

type RunResult = { status: number | null; stdout: string; stderr: string };
type Row = Record<string, unknown>;

function run(args: string[]): RunResult {
  const result = spawnSync("supabase", args, { encoding: "utf8" });
  if (result.error) throw result.error;
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

function query(sql: string): Row[] {
  const result = run(["db", "query", sql, "--agent", "no", "-o", "json"]);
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

function columns(table: string): Row[] {
  return query(
    `select column_name, udt_name, is_nullable, column_default
       from information_schema.columns
      where table_schema = 'public' and table_name = '${table}'
      order by ordinal_position`,
  );
}

function constraints(
  table: string,
): Map<string, { type: string; definition: string }> {
  const rows = query(
    `select c.conname, c.contype::text as contype, pg_catalog.pg_get_constraintdef(c.oid) as definition
       from pg_catalog.pg_constraint c
       join pg_catalog.pg_class t on t.oid = c.conrelid
       join pg_catalog.pg_namespace n on n.oid = t.relnamespace
      where n.nspname = 'public' and t.relname = '${table}'`,
  );
  return new Map(
    rows.map((row) => [
      String(row.conname),
      { type: String(row.contype), definition: String(row.definition) },
    ]),
  );
}

function constraintDefinition(
  map: Map<string, { type: string; definition: string }>,
  name: string,
  type: string,
): string {
  const constraint = map.get(name);
  assert.ok(constraint, `falta la restricción ${name}`);
  assert.equal(constraint.type, type, `${name} no es de tipo ${type}`);
  return constraint.definition;
}

before(() => {
  if (run(["status", "-o", "json"]).status !== 0) {
    const start = run(["start"]);
    assert.equal(start.status, 0, `supabase start falló: ${start.stderr}`);
  }
  const reset = run(["db", "reset"]);
  assert.equal(reset.status, 0, `supabase db reset falló: ${reset.stderr}`);
});

test("AT-41 profiles tiene las columnas y restricciones de DATA_MODEL §3.1", () => {
  assert.deepEqual(columns("profiles"), [
    {
      column_name: "id",
      udt_name: "uuid",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "full_name",
      udt_name: "text",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "role",
      udt_name: "user_role",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "created_at",
      udt_name: "timestamptz",
      is_nullable: "NO",
      column_default: "now()",
    },
  ]);
  const found = constraints("profiles");
  assert.equal(
    constraintDefinition(found, "profiles_pkey", "p"),
    "PRIMARY KEY (id)",
  );
  assert.equal(
    constraintDefinition(found, "profiles_id_fkey", "f"),
    "FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE",
  );
  assert.match(
    constraintDefinition(found, "profiles_full_name_length", "c"),
    /char_length\(full_name\) >= 1\).*char_length\(full_name\) <= 120\)/,
  );
  assert.equal(
    found.size,
    3,
    `restricciones inesperadas en profiles: ${[...found.keys()].join(", ")}`,
  );
});

test("AT-41 categories tiene las columnas y restricciones de DATA_MODEL §3.2 y RN-02", () => {
  assert.deepEqual(columns("categories"), [
    {
      column_name: "code",
      udt_name: "text",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "name",
      udt_name: "text",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "owner_id",
      udt_name: "uuid",
      is_nullable: "NO",
      column_default: null,
    },
    {
      column_name: "sort_order",
      udt_name: "int2",
      is_nullable: "NO",
      column_default: null,
    },
  ]);
  const found = constraints("categories");
  assert.equal(
    constraintDefinition(found, "categories_pkey", "p"),
    "PRIMARY KEY (code)",
  );
  assert.equal(
    constraintDefinition(found, "categories_name_key", "u"),
    "UNIQUE (name)",
  );
  assert.equal(
    constraintDefinition(found, "categories_sort_order_key", "u"),
    "UNIQUE (sort_order)",
  );
  assert.match(
    constraintDefinition(found, "categories_owner_id_fkey", "f"),
    /^FOREIGN KEY \(owner_id\) REFERENCES (public\.)?profiles\(id\) ON DELETE RESTRICT$/,
  );
  assert.match(
    constraintDefinition(found, "categories_code_format", "c"),
    /code ~ '\^\[a-z_\]\+\$'/,
  );
  assert.equal(
    found.size,
    5,
    `restricciones inesperadas en categories: ${[...found.keys()].join(", ")}`,
  );
});

test("AT-41 cada restricción de profiles y categories acepta y rechaza lo que dice DATA_MODEL", () => {
  const result = run([
    "db",
    "query",
    "-f",
    CONSTRAINT_CASES_SQL,
    "--agent",
    "no",
    "-o",
    "json",
  ]);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});

test("TP-04 profiles y categories tienen RLS activado y ninguna política", () => {
  const tables = query(
    `select c.relname, c.relrowsecurity
       from pg_catalog.pg_class c
       join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname in ('profiles', 'categories')
      order by c.relname`,
  );
  assert.deepEqual(tables, [
    { relname: "categories", relrowsecurity: true },
    { relname: "profiles", relrowsecurity: true },
  ]);
  const policies = query(
    `select count(*)::int as n from pg_catalog.pg_policies
      where schemaname = 'public' and tablename in ('profiles', 'categories')`,
  );
  assert.deepEqual(policies, [{ n: 0 }]);
});

test("AT-41 db reset aplica exactamente las migraciones de tipos y de profiles y categories, en ese orden", () => {
  const migrations = query(
    "select version, name from supabase_migrations.schema_migrations order by version",
  );
  assert.deepEqual(
    migrations.map((row) => row.name),
    ["enum_types", "profiles_categories"],
  );
  for (const row of migrations) assert.match(String(row.version), /^\d{14}$/);
});
