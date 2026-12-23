// TP-04 (CHG-015): privilegios de tabla de service_role. Cada escenario compone un bloque DO que
// deja a service_role en un estado de partida, aplica el SQL de la migración leído del fichero y
// comprueba el resultado. Todo se deshace al final con una excepción controlada, así que nunca se
// tocan los privilegios reales de la base compartida.
import { test } from "vitest";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "../harness/sql";

const MIGRATIONS = fileURLToPath(
  new URL("../../../supabase/migrations", import.meta.url),
);

/** Sentencias de la migración de privilegios de service_role, sin comentarios. */
function migrationStatements(): string[] {
  const file = readdirSync(MIGRATIONS).find((name) =>
    name.endsWith("_service_role_table_privileges.sql"),
  );
  assert.ok(file, "falta la migración *_service_role_table_privileges.sql");
  return readFileSync(join(MIGRATIONS, file), "utf8")
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
}

const TABLES = ["tickets", "profiles", "categories", "ticket_events"] as const;
const PRIVILEGES = [
  "SELECT",
  "INSERT",
  "UPDATE",
  "DELETE",
  "TRUNCATE",
] as const;

function applyMigration(): string {
  const statements = migrationStatements();
  assert.ok(statements.length > 0, "la migración no tiene sentencias");
  return statements
    .map((statement) => `    execute $mig$${statement}$mig$;`)
    .join("\n");
}

/** Comprobaciones de privilegio de service_role contra los privilegios esperados por tabla. */
function privilegeChecks(expected: Record<string, readonly string[]>): string {
  const rows: string[] = [];
  for (const table of TABLES) {
    for (const privilege of PRIVILEGES) {
      const want = (expected[table] ?? []).includes(privilege);
      rows.push(`      ('${table}', '${privilege}', ${want})`);
    }
  }
  return `    for chk in select * from (values
${rows.join(",\n")}
    ) as c(tbl, priv, want) loop
      if has_table_privilege('service_role', 'public.' || chk.tbl, chk.priv) <> chk.want then
        failures := failures || format('service_role %s en %s: esperado %s', chk.priv, chk.tbl, chk.want);
      end if;
    end loop;`;
}

function runScenario(label: string, body: string): void {
  const sql = `do $$
declare
  chk record;
  failures text[] := '{}';
  before_state text;
  after_state text;
begin
  begin
${body}
    raise exception using errcode = 'P0001', message = 'tp04-rollback';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'tp04-rollback' then
      raise;
    end if;
  end;
  if cardinality(failures) > 0 then
    raise exception 'TP-04 ${label}: %', array_to_string(failures, ' | ');
  end if;
end
$$;`;
  const dir = mkdtempSync(join(tmpdir(), "fusuma-grants-"));
  try {
    const file = join(dir, "case.sql");
    writeFileSync(file, sql);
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

// Estado de producción (Q10): service_role solo tenía TRUNCATE y nada sobre ticket_events.
const PRODUCTION_START = `    revoke all on public.tickets, public.profiles, public.categories, public.ticket_events from service_role;
    grant truncate on public.tickets, public.profiles, public.categories to service_role;`;

// Estado de local: privilegios por defecto amplios (ticket_events ya sin TRUNCATE por T2-04).
const LOCAL_START = `    grant all on public.tickets, public.profiles, public.categories to service_role;`;

const ROLE_STATE = `string_agg(format('%s:%s:%s:%s', r.rolname, t.tbl, p.priv, has_table_privilege(r.rolname, 'public.' || t.tbl, p.priv)), ',' order by r.rolname, t.tbl, p.priv)
         || '|' || (select coalesce(relacl::text, '') from pg_class where oid = 'public.ticket_events'::regclass)
      from (values ('anon'), ('authenticated')) r(rolname),
           (values ('tickets'), ('profiles'), ('categories'), ('ticket_events')) t(tbl),
           (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) p(priv)`;

const USER = "00000000-0000-4000-8000-0000000000c1";

test("TP-04 service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories (escenario A)", () => {
  runScenario(
    "privilegios de service_role, escenario producción",
    `${PRODUCTION_START}
${applyMigration()}
${privilegeChecks({
  tickets: ["SELECT"],
  profiles: ["SELECT", "INSERT", "UPDATE"],
  categories: ["SELECT", "INSERT", "UPDATE"],
})}`,
  );
});

test("TP-04 service_role no tiene TRUNCATE y no escribe en tickets ni ticket_events (escenarios A y B)", () => {
  runScenario(
    "sin TRUNCATE, escenario local",
    `${LOCAL_START}
${applyMigration()}
    for chk in select unnest(array['tickets','profiles','categories','ticket_events']) as tbl loop
      if has_table_privilege('service_role', 'public.' || chk.tbl, 'TRUNCATE') then
        failures := failures || format('service_role conserva TRUNCATE en %s', chk.tbl);
      end if;
    end loop;`,
  );
  runScenario(
    "sin escritura directa en tickets y ticket_events, escenario producción",
    `${PRODUCTION_START}
${applyMigration()}
    for chk in select * from (values
      ('tickets','INSERT'),('tickets','UPDATE'),('tickets','DELETE'),
      ('ticket_events','INSERT'),('ticket_events','UPDATE'),('ticket_events','DELETE')
    ) as c(tbl, priv) loop
      if has_table_privilege('service_role', 'public.' || chk.tbl, chk.priv) then
        failures := failures || format('service_role puede %s en %s', chk.priv, chk.tbl);
      end if;
    end loop;`,
  );
});

test("TP-04 la migración no cambia lo de anon, authenticated ni el ACL de ticket_events", () => {
  runScenario(
    "anon, authenticated y ticket_events no cambian",
    `${LOCAL_START}
    select ${ROLE_STATE} into before_state;
${applyMigration()}
    select ${ROLE_STATE} into after_state;
    if before_state is distinct from after_state then
      failures := failures || 'cambiaron los privilegios de anon, authenticated o el ACL de ticket_events';
    end if;`,
  );
});

test("TP-04 service_role hace upsert de profiles y categories y lee tickets (escenario A)", () => {
  runScenario(
    "upsert y lectura como service_role",
    `${PRODUCTION_START}
${applyMigration()}
    insert into auth.users (id, email) values ('${USER}', 'tp04-grants@example.test');
    set local role service_role;
    insert into public.profiles (id, full_name, role) values ('${USER}', 'Uno', 'owner')
      on conflict (id) do update set full_name = excluded.full_name, role = excluded.role;
    insert into public.profiles (id, full_name, role) values ('${USER}', 'Dos', 'owner')
      on conflict (id) do update set full_name = excluded.full_name, role = excluded.role;
    insert into public.categories (code, name, owner_id, sort_order) values ('tp_grants', 'TP grants', '${USER}', 99)
      on conflict (code) do update set name = excluded.name, owner_id = excluded.owner_id, sort_order = excluded.sort_order;
    perform count(*) from public.tickets;
    reset role;`,
  );
});
