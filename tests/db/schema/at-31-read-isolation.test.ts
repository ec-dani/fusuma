// Aislamiento de lectura (T2-06, CA-15). Contra la base local recreada con `supabase db reset`.
// Primera versión de AT-31, con los claims JWT simulados en SQL; T2-10 la pasa al proyecto db de
// Vitest con un cliente real de cada rol. Se lanza con
// `node --test --test-concurrency=1 tests/db/schema/at-31-read-isolation.test.ts`.
import { before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { resetDatabase, runSqlFile } from "./stack.ts";

const READ_ISOLATION_SQL = fileURLToPath(
  new URL("./at-31-read-isolation.sql", import.meta.url),
);

before(() => resetDatabase());

test("AT-31 el administrador lee todo, cada responsable solo sus tickets y eventos", () => {
  runSqlFile(READ_ISOLATION_SQL);
});
