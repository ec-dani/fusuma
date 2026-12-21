// Configuración de Supabase local y registro público desactivado (T2-01: CA-1 a CA-4 y CA-12).
// Se ejecuta con `node --test tests/db/schema/at-34-local-auth.test.ts` y necesita Docker.
// Primera versión de AT-34 y AT-41; T2-08 o T2-10 las pasan al proyecto db de Vitest.
import { before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const SUPABASE_DIR = "supabase";
const CONFIG_TOML = join(SUPABASE_DIR, "config.toml");

type RunResult = { status: number | null; stdout: string; stderr: string };

function run(command: string, args: string[]): RunResult {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.error) throw result.error;
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

// Lector mínimo de TOML: solo `clave = valor` dentro de `[sección]`, suficiente para config.toml.
function readTomlValues(path: string): Map<string, string> {
  const values = new Map<string, string>();
  let section = "";
  for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    const header = /^\[([^\]]+)\]$/.exec(line);
    if (header) {
      section = header[1].trim();
      continue;
    }
    const pair = /^([A-Za-z0-9_]+)\s*=\s*(.+)$/.exec(line);
    if (pair) values.set(`${section}.${pair[1]}`, pair[2].trim());
  }
  return values;
}

type LocalStack = { apiUrl: string; publishableKey: string };

function readStatus(): LocalStack | null {
  const status = run("supabase", ["status", "-o", "json"]);
  if (status.status !== 0) return null;
  const parsed: Record<string, unknown> = JSON.parse(status.stdout);
  const apiUrl = parsed.API_URL;
  const publishableKey = parsed.PUBLISHABLE_KEY ?? parsed.ANON_KEY;
  if (typeof apiUrl !== "string" || typeof publishableKey !== "string")
    return null;
  return { apiUrl, publishableKey };
}

function countAuthUsers(): number {
  const result = run("supabase", [
    "db",
    "query",
    "select count(*)::int as n from auth.users",
    "-o",
    "json",
  ]);
  assert.equal(result.status, 0, `db query falló: ${result.stderr}`);
  const match = /"n"\s*:\s*(\d+)/.exec(result.stdout);
  assert.ok(match, `salida inesperada de db query: ${result.stdout}`);
  return Number(match[1]);
}

async function signUp(
  stack: LocalStack,
  body: Record<string, unknown>,
): Promise<{ status: number; errorCode: string }> {
  const response = await fetch(`${stack.apiUrl}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: stack.publishableKey,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payload: Record<string, unknown> = await response
    .json()
    .catch(() => ({}));
  const errorCode =
    typeof payload.error_code === "string" ? payload.error_code : "";
  return { status: response.status, errorCode };
}

test("AT-34 la configuración local es supabase/config.toml, sin config.json ni config.jsonc", () => {
  assert.ok(existsSync(CONFIG_TOML), "falta supabase/config.toml");
  assert.ok(
    !existsSync(join(SUPABASE_DIR, "config.json")),
    "config.json tendría precedencia sobre config.toml",
  );
  assert.ok(
    !existsSync(join(SUPABASE_DIR, "config.jsonc")),
    "config.jsonc tendría precedencia sobre config.toml",
  );
});

test("AT-34 config.toml desactiva el registro y el acceso anónimo, y mantiene el email para iniciar sesión", () => {
  const values = readTomlValues(CONFIG_TOML);
  assert.equal(values.get("auth.enable_signup"), "false");
  assert.equal(
    values.get("auth.email.enabled"),
    "true",
    "el inicio de sesión con email debe seguir disponible",
  );
  assert.equal(values.get("auth.enable_anonymous_sign_ins"), "false");
  assert.equal(values.get("db.seed.enabled"), "false");
  assert.equal(values.get(".project_id"), '"fusuma"');
});

test("REV-04 sin ficheros de entorno versionados ni claves en la configuración o en las pruebas", () => {
  const tracked = run("git", ["ls-files", SUPABASE_DIR, "tests/db"]);
  assert.equal(tracked.status, 0);
  const envFiles = tracked.stdout
    .split(/\r?\n/)
    .filter((file) => /(^|\/)\.env/.test(file));
  assert.deepEqual(envFiles, []);
  const gitignore = readFileSync(join(SUPABASE_DIR, ".gitignore"), "utf8");
  assert.match(gitignore, /\.env/);
  const keyPattern =
    /sb_(secret|publishable)_[A-Za-z0-9_-]{8,}|eyJ[A-Za-z0-9_-]{20,}/;
  assert.doesNotMatch(readFileSync(CONFIG_TOML, "utf8"), keyPattern);
  assert.doesNotMatch(
    readFileSync(new URL(import.meta.url), "utf8"),
    keyPattern,
  );
});

describe("pila local", () => {
  let stack: LocalStack;

  before(() => {
    assert.ok(
      existsSync(CONFIG_TOML),
      "sin supabase/config.toml no se arranca la pila",
    );
    if (readStatus() === null) {
      const start = run("supabase", ["start"]);
      assert.equal(start.status, 0, `supabase start falló: ${start.stderr}`);
    }
    const reset = run("supabase", ["db", "reset"]);
    assert.equal(reset.status, 0, `supabase db reset falló: ${reset.stderr}`);
    const status = readStatus();
    assert.ok(
      status,
      "supabase status no devuelve la URL de la API ni la clave publicable",
    );
    stack = status;
  });

  test("AT-41 supabase start y supabase db reset terminan con código 0", () => {
    assert.ok(stack.apiUrl.startsWith("http"));
  });

  test("AT-34 el registro con email y contraseña se rechaza y auth.users no cambia", async (t) => {
    const before = countAuthUsers();
    const result = await signUp(stack, {
      email: "at-34@example.test",
      password: "at-34-password",
    });
    t.diagnostic(
      `signup con email: HTTP ${result.status}, error_code ${result.errorCode}`,
    );
    assert.ok(
      result.status >= 400 && result.status < 500,
      `HTTP ${result.status}`,
    );
    assert.equal(countAuthUsers(), before);
  });

  test("AT-34 el registro anónimo se rechaza y auth.users no cambia", async (t) => {
    const before = countAuthUsers();
    const result = await signUp(stack, {});
    t.diagnostic(
      `signup anónimo: HTTP ${result.status}, error_code ${result.errorCode}`,
    );
    assert.ok(
      result.status >= 400 && result.status < 500,
      `HTTP ${result.status}`,
    );
    assert.equal(countAuthUsers(), before);
  });
});
