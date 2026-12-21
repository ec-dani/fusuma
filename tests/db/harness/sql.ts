// Ayuda SQL del arnés de pruebas DB (C-02, DD-3): lanza SQL de superusuario con `supabase db query`,
// que solo admite una sentencia por llamada, y lee el catálogo. Sustituye a tests/db/schema/stack.ts.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type Row = Record<string, unknown>;
type RunResult = { status: number | null; stdout: string; stderr: string };

export function run(args: string[]): RunResult {
  const result = spawnSync("supabase", args, { encoding: "utf8" });
  if (result.error) throw result.error;
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

/** Arranca la pila si no está en marcha y recrea la base desde las migraciones. */
export function resetDatabase(): void {
  if (run(["status", "-o", "json"]).status !== 0) {
    const start = run(["start"]);
    assert.equal(start.status, 0, `supabase start falló: ${start.stderr}`);
  }
  const reset = run(["db", "reset"]);
  assert.equal(reset.status, 0, `supabase db reset falló: ${reset.stderr}`);
}

export function query(sql: string): Row[] {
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
  return rows as Row[];
}

// El seed deja perfiles y categorías en la base. Los casos de los bloques DO insertan los suyos con
// identificadores fijos y deben partir de una base sin ellos (ni los tickets de la factoría); el borrado va dentro del subbloque que
// cada fichero deshace al final con una excepción controlada, así que nunca se confirma.
const EMPTY_BASE = [
  "  begin",
  // Sin comprobar claves ajenas, para vaciar tickets sin tocar el historial, que es de solo inserción.
  "    set local session_replication_role = replica;",
  "    delete from public.tickets;",
  "    delete from public.categories;",
  "    delete from public.profiles;",
  "    set local session_replication_role = origin;",
].join("\n");

/** Ejecuta un fichero SQL de un único bloque DO, que falla con la lista de discrepancias. */
export function runSqlFile(path: string): void {
  const source = readFileSync(path, "utf8").replace(/^ {2}begin$/m, EMPTY_BASE);
  const dir = mkdtempSync(join(tmpdir(), "fusuma-sql-"));
  try {
    const file = join(dir, "case.sql");
    writeFileSync(file, source);
    const result = run([
      "db",
      "query",
      "-f",
      file,
      "--agent",
      "no",
      "-o",
      "json",
    ]);
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function columns(table: string): Row[] {
  return query(
    `select column_name, udt_name, is_nullable, column_default
       from information_schema.columns
      where table_schema = 'public' and table_name = '${table}'
      order by ordinal_position`,
  );
}

export type ConstraintMap = Map<string, { type: string; definition: string }>;

export function constraints(table: string): ConstraintMap {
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

export function constraintDefinition(
  map: ConstraintMap,
  name: string,
  type: string,
): string {
  const constraint = map.get(name);
  assert.ok(constraint, `falta la restricción ${name}`);
  assert.equal(constraint.type, type, `${name} no es de tipo ${type}`);
  return constraint.definition;
}

export function indexes(table: string): Map<string, string> {
  const rows = query(
    `select indexname, indexdef from pg_catalog.pg_indexes where schemaname = 'public' and tablename = '${table}'`,
  );
  return new Map(
    rows.map((row) => [String(row.indexname), String(row.indexdef)]),
  );
}
