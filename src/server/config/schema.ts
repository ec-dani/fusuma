/**
 * Esquema de configuración (contrato C-03, ARCHITECTURE §7.1).
 *
 * Módulo puro: no importa `server-only` ni `next/*` y nunca lee el entorno
 * del proceso. Cada función recibe el entorno por parámetro, para que los
 * scripts y las pruebas puedan usarlo (regla 9 de §7.1).
 */
import { z } from "zod";

export type Env = Readonly<Record<string, string | undefined>>;

export type SupabaseConfig = {
  url: string;
  publishableKey: string;
  secretKey: string;
};

type ConfigIssue = { variable: string; reason: string };

/** Error de configuración: nombra cada variable y su motivo, nunca un valor. */
export class ConfigError extends Error {
  readonly variables: readonly string[];

  constructor(issues: readonly ConfigIssue[]) {
    const lines = issues.map(
      ({ variable, reason }) => `- ${variable}: ${reason}`,
    );
    super(`Configuración no válida (ARCHITECTURE §7):\n${lines.join("\n")}`);
    this.name = "ConfigError";
    this.variables = issues.map(({ variable }) => variable);
  }
}

const MISSING = "falta o está vacía";

/** Regla 1 de §7.1: una variable vacía cuenta como ausente. */
function normalize(
  env: Env,
  names: readonly string[],
): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  for (const name of names) {
    const value = env[name];
    result[name] =
      value === undefined || value.trim() === "" ? undefined : value;
  }
  return result;
}

/**
 * Valida `shape` contra el entorno normalizado. Devuelve los datos o los
 * problemas por variable; los motivos salen de los mensajes del esquema,
 * nunca del valor recibido.
 */
function validate<Shape extends z.ZodRawShape>(
  env: Env,
  shape: Shape,
):
  | { data: z.infer<z.ZodObject<Shape>>; issues: [] }
  | { data: null; issues: ConfigIssue[] } {
  const names = Object.keys(shape);
  const input = normalize(env, names);
  const result = z.object(shape).safeParse(input);
  if (result.success) return { data: result.data, issues: [] };

  const issues: ConfigIssue[] = [];
  for (const name of names) {
    const issue = result.error.issues.find(
      (candidate) => candidate.path[0] === name,
    );
    if (!issue) continue;
    issues.push({
      variable: name,
      reason: input[name] === undefined ? MISSING : issue.message,
    });
  }
  return { data: null, issues };
}

const supabaseShape = {
  NEXT_PUBLIC_SUPABASE_URL: z.url({
    protocol: /^https?$/,
    error: "debe ser una URL http o https",
  }),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .startsWith("sb_publishable_", {
      error: "debe empezar por sb_publishable_",
    }),
  SUPABASE_SECRET_KEY: z
    .string()
    .startsWith("sb_secret_", { error: "debe empezar por sb_secret_" }),
};

export function parseSupabaseConfig(env: Env): SupabaseConfig {
  const result = validate(env, supabaseShape);
  if (result.data === null) throw new ConfigError(result.issues);
  return {
    url: result.data.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    secretKey: result.data.SUPABASE_SECRET_KEY,
  };
}
