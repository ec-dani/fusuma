// Entorno de la pila local para el E2E con base de datos (T6-03, DA-7). Se lee de `supabase status -o env`
// al cargar `playwright.db.config.ts`, porque el `webServer` arranca antes que el `globalSetup` y
// `NEXT_PUBLIC_*` se incrusta en el build. Las claves nunca se escriben en disco ni se imprimen.
import { run } from "../../db/harness/sql";

export type StackStatus = {
  url: string;
  publishableKey: string;
  secretKey: string;
};

// Contraseña de demostración solo para pruebas locales; la misma que usa el arnés DB.
const LOCAL_DEMO_PASSWORD = "demo-local-tests-2026";
const NOT_LOCAL =
  "NEXT_PUBLIC_SUPABASE_URL no apunta a la pila local (127.0.0.1, localhost o [::1])";
const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);
const STATUS_FAILED = "supabase status falló: ¿está arrancada la pila local?";

// El E2E con base de datos siembra y reinicia datos: solo puede apuntar a la pila local (SEC-07).
function isLocalUrl(value: string): boolean {
  try {
    return LOCAL_HOSTS.has(new URL(value).hostname);
  } catch {
    return false;
  }
}

export function parseStatusEnv(output: string): StackStatus {
  const values = new Map<string, string>();
  for (const line of output.split("\n")) {
    const match = /^([A-Z_0-9]+)="?(.*?)"?$/.exec(line.trim());
    if (match?.[1] && match[2] !== undefined) values.set(match[1], match[2]);
  }
  const url = values.get("API_URL");
  const publishableKey =
    values.get("PUBLISHABLE_KEY") ?? values.get("ANON_KEY");
  const secretKey = values.get("SECRET_KEY") ?? values.get("SERVICE_ROLE_KEY");
  if (!url || !publishableKey || !secretKey) {
    // Solo nombres: la salida de `supabase status` lleva claves.
    const missing = [
      ...(url ? [] : ["API_URL"]),
      ...(publishableKey ? [] : ["PUBLISHABLE_KEY (o ANON_KEY)"]),
      ...(secretKey ? [] : ["SECRET_KEY (o SERVICE_ROLE_KEY)"]),
    ];
    throw new Error(`supabase status no devolvió ${missing.join(", ")}`);
  }
  return { url, publishableKey, secretKey };
}

function defaultRunStatus(): string {
  const result = run(["status", "-o", "env"]);
  if (result.status !== 0) throw new Error(STATUS_FAILED);
  return result.stdout;
}

/**
 * Variables que faltan en `env` para que la app y el arnés usen la pila local. Con
 * `NEXT_PUBLIC_SUPABASE_URL` local definida no ejecuta `supabase` y una que no es local es un error; `DEMO_PASSWORD` solo se añade si falta.
 */
export function resolveStackEnv(
  env: Record<string, string | undefined>,
  runStatus: () => string = defaultRunStatus,
): Record<string, string> {
  const added: Record<string, string> = {};
  if (env.NEXT_PUBLIC_SUPABASE_URL && !isLocalUrl(env.NEXT_PUBLIC_SUPABASE_URL))
    throw new Error(NOT_LOCAL);
  if (!env.NEXT_PUBLIC_SUPABASE_URL) {
    let status: StackStatus;
    try {
      status = parseStatusEnv(runStatus());
    } catch (error) {
      // Solo se conservan los mensajes propios (sin valores); cualquier otro error puede llevar claves.
      const own =
        error instanceof Error && /^supabase status/.test(error.message);
      throw new Error(own ? (error as Error).message : STATUS_FAILED);
    }
    added.NEXT_PUBLIC_SUPABASE_URL = status.url;
    added.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = status.publishableKey;
    added.SUPABASE_SECRET_KEY = status.secretKey;
  }
  if (!env.DEMO_PASSWORD) added.DEMO_PASSWORD = LOCAL_DEMO_PASSWORD;
  return added;
}
