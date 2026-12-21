// Esquema private y privilegios (T2-06, CA-10, CA-11, CA-13 y CA-14). Contra la base local
// recreada con `supabase db reset`. Primera versión de TP-04; T2-10 la pasa al proyecto db de Vitest.
// Se lanza con `node --test --test-concurrency=1 tests/db/schema/tp-04-privileges.test.ts`.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { query, resetDatabase, runSqlFile } from "./stack.ts";

const DEFAULT_PRIVILEGES_SQL = fileURLToPath(
  new URL("./tp-04-default-privileges.sql", import.meta.url),
);
const IS_ADMIN_SQL = fileURLToPath(
  new URL("./tp-04-is-admin.sql", import.meta.url),
);
const CONFIG_TOML = fileURLToPath(
  new URL("../../../supabase/config.toml", import.meta.url),
);

const TABLES = ["profiles", "categories", "tickets", "ticket_events"];
// Los ocho privilegios de tabla de Postgres 17, MAINTAIN incluido.
const TABLE_PRIVILEGES = [
  "SELECT",
  "INSERT",
  "UPDATE",
  "DELETE",
  "TRUNCATE",
  "REFERENCES",
  "TRIGGER",
  "MAINTAIN",
];

before(() => resetDatabase());

test("TP-04 private.is_admin() es SECURITY DEFINER, STABLE, con search_path vacío y EXECUTE solo para authenticated", () => {
  const [fn] = query(
    `select p.prosecdef, p.provolatile::text as provolatile, coalesce(p.proconfig, '{}') as proconfig,
            pg_catalog.format_type(p.prorettype, null) as returns,
            has_schema_privilege('authenticated', 'private', 'USAGE') as authenticated_usage,
            has_schema_privilege('anon', 'private', 'USAGE') as anon_usage,
            has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
            has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
            exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                     where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public_execute
       from pg_catalog.pg_proc p
       join pg_catalog.pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'private' and p.proname = 'is_admin'`,
  );
  assert.ok(fn, "falta private.is_admin()");
  assert.deepEqual(fn, {
    prosecdef: true,
    provolatile: "s",
    proconfig: ['search_path=""'],
    returns: "boolean",
    authenticated_usage: true,
    anon_usage: false,
    authenticated_execute: true,
    anon_execute: false,
    public_execute: false,
  });
});

test("TP-04 private.is_admin() es true solo para el administrador", () => {
  runSqlFile(IS_ADMIN_SQL);
});

test("TP-04 private no figura entre los esquemas expuestos de la API de datos", () => {
  const config = readFileSync(CONFIG_TOML, "utf8");
  const match = /^\[api\][\s\S]*?^schemas\s*=\s*\[([^\]]*)\]/m.exec(config);
  assert.ok(match, "no se encontró [api] schemas en config.toml");
  const schemas = (match[1] ?? "")
    .split(",")
    .map((schema) => schema.trim().replace(/"/g, ""));
  assert.ok(
    schemas.includes("public"),
    `schemas inesperados: ${schemas.join(", ")}`,
  );
  assert.ok(
    !schemas.includes("private"),
    "private está expuesto en la API de datos",
  );
});

test("TP-04 anon no tiene ningún privilegio de tabla y authenticated solo SELECT en las cuatro tablas", () => {
  const rows = query(
    `select r.role, t.tbl,
            coalesce(jsonb_agg(p.priv order by p.ord)
                     filter (where has_table_privilege(r.role, 'public.' || t.tbl, p.priv)), '[]'::jsonb) as granted
       from (values ('anon'), ('authenticated')) as r(role)
      cross join (values ${TABLES.map((table) => `('${table}')`).join(", ")}) as t(tbl)
      cross join (values ${TABLE_PRIVILEGES.map((privilege, index) => `(${index}, '${privilege}')`).join(", ")}) as p(ord, priv)
      group by r.role, t.tbl`,
  );
  const found: Record<string, unknown> = {};
  for (const row of rows) found[`${row.role}.${row.tbl}`] = row.granted;
  assert.deepEqual(found, {
    "anon.profiles": [],
    "anon.categories": [],
    "anon.tickets": [],
    "anon.ticket_events": [],
    "authenticated.profiles": ["SELECT"],
    "authenticated.categories": ["SELECT"],
    "authenticated.tickets": ["SELECT"],
    "authenticated.ticket_events": ["SELECT"],
  });
  // Tampoco por columna.
  const columnGrants = query(
    `select c.relname, a.attname
       from pg_catalog.pg_attribute a
       join pg_catalog.pg_class c on c.oid = a.attrelid
       join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname in ('profiles', 'categories', 'tickets', 'ticket_events')
        and a.attnum > 0 and not a.attisdropped
        and (has_column_privilege('anon', c.oid, a.attnum, 'SELECT, INSERT, UPDATE, REFERENCES')
             or has_column_privilege('authenticated', c.oid, a.attnum, 'INSERT, UPDATE, REFERENCES'))`,
  );
  assert.deepEqual(columnGrants, []);
});

test("TP-04 lo que se crea después nace sin privilegios para anon, authenticated ni PUBLIC", () => {
  runSqlFile(DEFAULT_PRIVILEGES_SQL);
});
