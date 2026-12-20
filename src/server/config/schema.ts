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

export const CLASSIFIER_REASONING_LEVELS = [
  "provider-default",
  "none",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
] as const;

export type ClassifierReasoning = (typeof CLASSIFIER_REASONING_LEVELS)[number];

type ClassifierTuning = {
  reasoning: ClassifierReasoning;
  concurrency: number;
  lowConfidenceThreshold: number;
};

/** Unión discriminada por `mode`: en `live` el modelo siempre existe (DD-4). */
export type ClassifierConfig =
  | ({ mode: "live"; model: string } & ClassifierTuning)
  | ({ mode: "fake"; model: string | null } & ClassifierTuning);

export type AppConfig = {
  supabase: SupabaseConfig;
  classifier: ClassifierConfig;
};

export type SeedConfig = { demoPassword: string };

type ConfigIssue = { variable: string; reason: string };

type Collected<T> =
  { config: T; issues: [] } | { config: null; issues: ConfigIssue[] };

function unwrap<T>(collected: Collected<T>): T {
  if (collected.config === null) throw new ConfigError(collected.issues);
  return collected.config;
}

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

function collectSupabase(env: Env): Collected<SupabaseConfig> {
  const result = validate(env, supabaseShape);
  if (result.data === null) return { config: null, issues: result.issues };
  return {
    config: {
      url: result.data.NEXT_PUBLIC_SUPABASE_URL,
      publishableKey: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      secretKey: result.data.SUPABASE_SECRET_KEY,
    },
    issues: [],
  };
}

export function parseSupabaseConfig(env: Env): SupabaseConfig {
  return unwrap(collectSupabase(env));
}

/** Regla 4 de §7.1: `creador/modelo`. */
const MODEL_ID = /^[a-z0-9-]+\/[A-Za-z0-9._:-]+$/;

const MODEL_REQUIRED = "es obligatoria en modo live";
const CONCURRENCY_ERROR = "debe ser un entero de 1 a 20";
const THRESHOLD_ERROR = "debe ser un número mayor que 0 y menor que 1";

const classifierShape = {
  CLASSIFIER_MODE: z
    .enum(["live", "fake"], { error: "debe ser live o fake" })
    .default("live"),
  CLASSIFIER_MODEL: z
    .string()
    .regex(MODEL_ID, { error: "debe tener la forma creador/modelo" })
    .optional(),
  CLASSIFIER_REASONING: z
    .enum(CLASSIFIER_REASONING_LEVELS, {
      error: `debe ser uno de: ${CLASSIFIER_REASONING_LEVELS.join(", ")}`,
    })
    .default("low"),
  CLASSIFIER_CONCURRENCY: z
    .string()
    .regex(/^\d+$/, { error: CONCURRENCY_ERROR })
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1, { error: CONCURRENCY_ERROR })
        .max(20, { error: CONCURRENCY_ERROR }),
    )
    .default(5),
  LOW_CONFIDENCE_THRESHOLD: z
    .string()
    .regex(/^\d+(\.\d+)?$/, { error: THRESHOLD_ERROR })
    .transform(Number)
    .pipe(
      z
        .number()
        .gt(0, { error: THRESHOLD_ERROR })
        .lt(1, { error: THRESHOLD_ERROR }),
    )
    .default(0.7),
};

const CLASSIFIER_VARIABLE_ORDER = [
  ...Object.keys(classifierShape),
  "AI_GATEWAY_API_KEY",
];

/** Despliegue de Vercel: el Gateway se autentica con OIDC (regla 6 de §7.1). */
function isVercelDeployment(env: Env): boolean {
  return env.VERCEL_ENV === "production" || env.VERCEL_ENV === "preview";
}

function isPresent(env: Env, name: string): boolean {
  return normalize(env, [name])[name] !== undefined;
}

/** Reglas que cruzan variables (reglas 4, 5 y 6 de §7.1). */
function crossClassifierIssues(env: Env): ConfigIssue[] {
  const mode = normalize(env, ["CLASSIFIER_MODE"]).CLASSIFIER_MODE ?? "live";
  const issues: ConfigIssue[] = [];

  if (mode === "live") {
    if (!isPresent(env, "CLASSIFIER_MODEL")) {
      issues.push({
        variable: "CLASSIFIER_MODEL",
        reason: MODEL_REQUIRED,
      });
    }
    const hasCredential =
      isPresent(env, "AI_GATEWAY_API_KEY") ||
      isPresent(env, "VERCEL_OIDC_TOKEN") ||
      isVercelDeployment(env);
    if (!hasCredential) {
      issues.push({
        variable: "AI_GATEWAY_API_KEY",
        reason:
          "es obligatoria en modo live fuera de Vercel (o el token de vercel env pull)",
      });
    }
  }

  if (mode === "fake" && env.VERCEL_ENV === "production") {
    issues.push({
      variable: "CLASSIFIER_MODE",
      reason: "fake no puede arrancar en producción (DP-04)",
    });
  }

  return issues;
}

function byVariableOrder(order: readonly string[]) {
  return (a: ConfigIssue, b: ConfigIssue) =>
    order.indexOf(a.variable) - order.indexOf(b.variable);
}

function collectClassifier(env: Env): Collected<ClassifierConfig> {
  const result = validate(env, classifierShape);
  const issues = [...result.issues, ...crossClassifierIssues(env)].sort(
    byVariableOrder(CLASSIFIER_VARIABLE_ORDER),
  );
  const data = result.data;
  if (data === null || issues.length > 0) return { config: null, issues };

  const tuning: ClassifierTuning = {
    reasoning: data.CLASSIFIER_REASONING,
    concurrency: data.CLASSIFIER_CONCURRENCY,
    lowConfidenceThreshold: data.LOW_CONFIDENCE_THRESHOLD,
  };
  if (data.CLASSIFIER_MODE === "fake") {
    return {
      config: { mode: "fake", model: data.CLASSIFIER_MODEL ?? null, ...tuning },
      issues: [],
    };
  }
  // En live la regla cruzada ya exigió el modelo; esta rama solo estrecha el tipo.
  if (data.CLASSIFIER_MODEL === undefined) {
    return {
      config: null,
      issues: [{ variable: "CLASSIFIER_MODEL", reason: MODEL_REQUIRED }],
    };
  }
  return {
    config: { mode: "live", model: data.CLASSIFIER_MODEL, ...tuning },
    issues: [],
  };
}

export function parseClassifierConfig(env: Env): ClassifierConfig {
  return unwrap(collectClassifier(env));
}

/** Configuración de la aplicación: Supabase y clasificador, sin el seed (DD-3). */
export function parseAppConfig(env: Env): AppConfig {
  const supabase = collectSupabase(env);
  const classifier = collectClassifier(env);
  if (supabase.config === null || classifier.config === null) {
    throw new ConfigError([...supabase.issues, ...classifier.issues]);
  }
  return { supabase: supabase.config, classifier: classifier.config };
}

const seedShape = {
  DEMO_PASSWORD: z.string(),
};

/** Configuración del seed local (`scripts/seed.ts`). */
export function parseSeedConfig(env: Env): SeedConfig {
  const result = validate(env, seedShape);
  if (result.data === null) throw new ConfigError(result.issues);
  return { demoPassword: result.data.DEMO_PASSWORD };
}
