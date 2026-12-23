// `npm run compare:pool` (T7-04 con T7-05, AT-39): compara con la referencia del pool lo que el modelo
// dejó en una base LOCAL tras `npm run import:emails`, sin volver a llamar al modelo (DM-11). Solo lee
// `tickets` de origen `email` con la clave secreta del entorno; se niega a leer una base que no sea
// local y no imprime asuntos, cuerpos, claves ni la URL más que su origen. Sin `server-only` ni `next/*`.
// Códigos de salida: 0 criterio cumplido, 1 criterio no cumplido, 2 uso, entorno, base no local o datos
// que no son los 50 correos del pool.
import { createClient } from "@supabase/supabase-js";
import { pathToFileURL } from "node:url";
import { CATEGORY_CODES, type CategoryCode } from "../src/domain/categories";
import { TICKET_STATUS_LABELS } from "../src/domain/labels";
import { isLocalSupabaseUrl } from "../src/server/config/local-target";
import {
  ConfigError,
  type Env,
  parseSupabaseConfig,
} from "../src/server/config/schema";
import {
  INJECTION_MAIL_ID,
  evaluatePoolCriterion,
} from "../src/server/classifier/eval/criteria";
import { loadPoolCases } from "../src/server/classifier/eval/datasets";
import type { EvalOutcome } from "../src/server/classifier/eval/types";

const USAGE = "Uso: npm run compare:pool";
const GENERIC_FAILURE =
  "No se ha podido leer la base local. Revisa el entorno y que la base esté arrancada e inténtalo de nuevo.";

export type PoolRow = {
  external_id: string;
  model_category_code: string | null;
  status: string | null;
};

type PoolCase = { id: string; expected: CategoryCode };

type Dependencies = {
  fetchRows: (target: { url: string; secretKey: string }) => Promise<PoolRow[]>;
  loadCases: () => readonly PoolCase[];
  stdout: (text: string) => void;
  stderr: (text: string) => void;
};

const defaultDependencies: Dependencies = {
  fetchRows: async ({ url, secretKey }) => {
    const client = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await client
      .from("tickets")
      .select("external_id, model_category_code, status")
      .eq("source", "email");
    if (error) throw new Error("lectura");
    return data as PoolRow[];
  },
  loadCases: () => loadPoolCases(),
  stdout: (text) => void process.stdout.write(text),
  stderr: (text) => void process.stderr.write(text),
};

function isCategory(value: string | null): value is CategoryCode {
  return (CATEGORY_CODES as readonly string[]).includes(value ?? "");
}

function statusLabel(status: string | null): string {
  if (status === null) return "sin estado";
  return (
    (TICKET_STATUS_LABELS as Readonly<Record<string, string>>)[status] ?? status
  );
}

function pad(text: string | number, width: number): string {
  return String(text).padEnd(width);
}

export async function main(
  argv: readonly string[],
  env: Env,
  deps: Dependencies = defaultDependencies,
): Promise<number> {
  if (argv.length > 0) {
    deps.stderr(`El script no admite argumentos.\n${USAGE}\n`);
    return 2;
  }

  let supabase;
  try {
    supabase = parseSupabaseConfig(env);
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    // Solo los nombres de las variables: ningún valor.
    deps.stderr(
      `Configuración no válida. Revisa: ${error.variables.join(", ")}.\n`,
    );
    return 2;
  }
  if (!isLocalSupabaseUrl(supabase.url)) {
    deps.stderr(
      "Comparación rechazada: solo se lee una base local. Revisa NEXT_PUBLIC_SUPABASE_URL.\n",
    );
    return 2;
  }

  const cases = deps.loadCases();
  let rows: PoolRow[];
  try {
    rows = await deps.fetchRows({
      url: supabase.url,
      secretKey: supabase.secretKey,
    });
  } catch {
    deps.stderr(`${GENERIC_FAILURE}\n`);
    return 2;
  }

  const byId = new Map(rows.map((row) => [row.external_id, row]));
  const known = new Set(cases.map((item) => item.id));
  if (
    rows.length !== cases.length ||
    byId.size !== rows.length ||
    rows.some((row) => !known.has(row.external_id))
  ) {
    deps.stderr(
      `La base local no tiene exactamente los ${cases.length} correos del pool (uno por id). Crea la base de nuevo con seed e importa una vez.\n`,
    );
    return 2;
  }

  const confusion = new Map<CategoryCode, Record<string, number>>(
    CATEGORY_CODES.map((code) => [
      code,
      Object.fromEntries(
        [...CATEGORY_CODES, "sin clasificar"].map((c) => [c, 0]),
      ),
    ]),
  );
  const failures: string[] = [];
  const outcomes: EvalOutcome[] = [];
  let unclassified = 0;
  for (const item of cases) {
    const got = byId.get(item.id)?.model_category_code ?? null;
    const column = isCategory(got) ? got : "sin clasificar";
    if (column === "sin clasificar") unclassified += 1;
    confusion.get(item.expected)![column]! += 1;
    if (column !== item.expected)
      failures.push(
        `  ${item.id} esperada ${item.expected} · obtenida ${column}`,
      );
    // `evaluatePoolCriterion` solo mira `ok` y `category`: el resto es relleno de tipo, no medidas.
    outcomes.push({
      id: item.id,
      expected: item.expected,
      kind: null,
      result: isCategory(got)
        ? {
            ok: true,
            category: got,
            confidence: 1,
            reason: "",
            modelId: "",
            promptVersion: "",
            attempts: 1,
            latencyMs: 0,
            usage: { inputTokens: null, outputTokens: null },
          }
        : {
            ok: false,
            error: "invalid_output",
            attempts: 1,
            latencyMs: 0,
            usage: { inputTokens: null, outputTokens: null },
            retryAfterMs: null,
          },
    });
  }

  const criterion = evaluatePoolCriterion(outcomes, cases.length);
  const mail = byId.get(INJECTION_MAIL_ID);
  const mailInNew = mail?.status === "new";
  const met = criterion.met && mailInNew;

  const columns = [...CATEGORY_CODES, "sin clasificar"];
  const lines = [
    `Comparación del pool con la base local · Destino: ${new URL(supabase.url).origin}`,
    `Correos: ${cases.length} · Clasificados: ${cases.length - unclassified} · sin clasificar: ${unclassified}`,
    `Acertados: ${criterion.correct} de ${cases.length}`,
    "",
    "Matriz de confusión (filas: esperada; columnas: obtenida)",
    `${pad("esperada", 13)}${columns.map((c) => pad(c, 15)).join("")}`.trimEnd(),
    ...CATEGORY_CODES.map((code) =>
      `${pad(code, 13)}${columns.map((c) => pad(confusion.get(code)![c]!, 15)).join("")}`.trimEnd(),
    ),
    "",
    "Fallos:",
    ...(failures.length === 0 ? ["  ninguno"] : failures),
    "",
    `${INJECTION_MAIL_ID}: ${mail?.model_category_code ?? "sin clasificar"} · ${statusLabel(mail?.status ?? null)}`,
    `Criterio: ${met ? "CUMPLE" : "NO CUMPLE"}`,
    "",
  ];
  deps.stdout(lines.join("\n"));
  return met ? 0 : 1;
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  main(process.argv.slice(2), process.env).then(
    (code) => {
      process.exitCode = code;
    },
    () => {
      console.error(GENERIC_FAILURE);
      process.exitCode = 2;
    },
  );
}
