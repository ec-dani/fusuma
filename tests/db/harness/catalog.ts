// Auditoría del catálogo de Postgres (TP-04, T2-10): funciones puras que juzgan filas del catálogo y
// lectores que las obtienen con `sql.query`. Vigilan también las funciones futuras de F3.
import { query } from "./sql";

export type FunctionRow = {
  schema: string;
  name: string;
  returns: string;
  securityDefiner: boolean;
  config: string[];
  publicExecute: boolean;
  anonExecute: boolean;
  authenticatedExecute: boolean;
};

export type TableRow = {
  name: string;
  rls: boolean;
  writePolicies: string[];
  anonPrivileges: string[];
  authenticatedPrivileges: string[];
};

/**
 * Toda función lleva `search_path` vacío; solo las de trigger pueden no ser SECURITY DEFINER (DA-7 de
 * T2-04); ni PUBLIC ni `anon` ejecutan nada; y `authenticated` solo lo que la lista permite
 * («esquema.nombre»), que hoy es `private.is_admin`.
 */
export function auditFunctions(
  rows: FunctionRow[],
  allowedForAuthenticated: string[],
): string[] {
  const problems: string[] = [];
  for (const row of rows) {
    const id = `${row.schema}.${row.name}`;
    if (!row.config.includes('search_path=""')) {
      problems.push(`${id}: sin search_path vacío`);
    }
    if (row.returns !== "trigger" && !row.securityDefiner) {
      problems.push(`${id}: no es SECURITY DEFINER`);
    }
    if (row.publicExecute) problems.push(`${id}: EXECUTE para PUBLIC`);
    if (row.anonExecute) problems.push(`${id}: EXECUTE para anon`);
    if (row.authenticatedExecute && !allowedForAuthenticated.includes(id)) {
      problems.push(`${id}: EXECUTE para authenticated sin permiso`);
    }
  }
  return problems;
}

/** RLS activado, ninguna política de escritura, nada para `anon` y solo SELECT para `authenticated`. */
export function auditTables(rows: TableRow[]): string[] {
  const problems: string[] = [];
  for (const row of rows) {
    if (!row.rls) problems.push(`${row.name}: RLS desactivado`);
    if (row.writePolicies.length > 0) {
      problems.push(
        `${row.name}: políticas de escritura ${row.writePolicies.join(", ")}`,
      );
    }
    if (row.anonPrivileges.length > 0) {
      problems.push(`${row.name}: anon tiene ${row.anonPrivileges.join(", ")}`);
    }
    if (row.authenticatedPrivileges.join(",") !== "SELECT") {
      problems.push(
        `${row.name}: authenticated tiene ${row.authenticatedPrivileges.join(", ") || "nada"}`,
      );
    }
  }
  return problems;
}

// `db query` entrega algunos arrays como JSON y otros (de tipos distintos de text) como literal de Postgres.
function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  const text = String(value ?? "");
  const inner = text.replace(/^\{|\}$/g, "");
  return inner === ""
    ? []
    : inner.split(",").map((item) => item.replace(/^"|"$/g, ""));
}

export function readFunctions(): FunctionRow[] {
  return query(
    `select n.nspname as schema, p.proname as name,
            pg_catalog.format_type(p.prorettype, null) as returns,
            p.prosecdef as security_definer,
            coalesce(p.proconfig, '{}'::text[]) as config,
            exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                     where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public_execute,
            has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
            has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute
       from pg_catalog.pg_proc p
       join pg_catalog.pg_namespace n on n.oid = p.pronamespace
      where n.nspname in ('public', 'private')
      order by 1, 2`,
  ).map((row) => ({
    schema: String(row.schema),
    name: String(row.name),
    returns: String(row.returns),
    securityDefiner: row.security_definer === true,
    config: toList(row.config),
    publicExecute: row.public_execute === true,
    anonExecute: row.anon_execute === true,
    authenticatedExecute: row.authenticated_execute === true,
  }));
}

// Los ocho privilegios de tabla de Postgres 17, MAINTAIN incluido.
const PRIVILEGES = [
  "SELECT",
  "INSERT",
  "UPDATE",
  "DELETE",
  "TRUNCATE",
  "REFERENCES",
  "TRIGGER",
  "MAINTAIN",
];

export function readTables(): TableRow[] {
  const granted = (role: string) =>
    PRIVILEGES.map(
      (privilege) =>
        `case when has_table_privilege('${role}', c.oid, '${privilege}') then '${privilege}' end`,
    ).join(", ");
  return query(
    `select c.relname as name, c.relrowsecurity as rls,
            coalesce((select array_agg(p.policyname order by p.policyname)
                        from pg_catalog.pg_policies p
                       where p.schemaname = 'public' and p.tablename = c.relname
                         and p.cmd <> 'SELECT'), '{}'::text[]) as write_policies,
            array_remove(array[${granted("anon")}], null) as anon_privileges,
            array_remove(array[${granted("authenticated")}], null) as authenticated_privileges
       from pg_catalog.pg_class c
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
      order by 1`,
  ).map((row) => ({
    name: String(row.name),
    rls: row.rls === true,
    writePolicies: toList(row.write_policies),
    anonPrivileges: toList(row.anon_privileges),
    authenticatedPrivileges: toList(row.authenticated_privileges),
  }));
}
