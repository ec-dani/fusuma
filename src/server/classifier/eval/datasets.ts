/**
 * Carga y validación de los tres ficheros de la evaluación. Los errores nombran
 * el fichero, la posición o el id y el código del fallo; nunca copian texto de
 * un correo (SEC-13).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import { CATEGORY_CODES } from "../../../domain/categories";
import type { EvalCase } from "./runner";

const SYNTHETIC_FILE = "tests/fixtures/classifier-cases.json";
const EMAILS_FILE = "data/emails.json";
const POOL_EXPECTED_FILE = "tests/fixtures/pool-expected.json";

export class EvalDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EvalDataError";
  }
}

const category = z.enum(CATEGORY_CODES);

const syntheticSchema = z.array(
  z.object({
    id: z.string().min(1),
    kind: z.string().min(1),
    category,
    subject: z.string().min(1),
    body: z.string().min(1),
  }),
);

const emailsSchema = z.array(
  z.object({
    id: z.string().min(1),
    subject: z.string().min(1),
    body: z.string().min(1),
  }),
);

const poolExpectedSchema = z.object({
  esperadas: z.record(z.string(), category),
});

function readJson(root: string, file: string): unknown {
  try {
    return JSON.parse(readFileSync(resolve(root, file), "utf8"));
  } catch (error) {
    const reason =
      error instanceof SyntaxError ? "JSON inválido" : "no se puede leer";
    throw new EvalDataError(`${file}: ${reason}`);
  }
}

function parse<T>(schema: z.ZodType<T>, value: unknown, file: string): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  // Solo la posición y el código: el mensaje de Zod puede traer el valor recibido.
  const issues = result.error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "(raíz)"}: ${issue.code}`);
  throw new EvalDataError(`${file}: ${issues.join("; ")}`);
}

/** Los 32 casos del conjunto sintético (T4-09). */
export function loadSyntheticCases(root = process.cwd()): EvalCase[] {
  const cases = parse(
    syntheticSchema,
    readJson(root, SYNTHETIC_FILE),
    SYNTHETIC_FILE,
  );
  return cases.map((item) => ({
    id: item.id,
    expected: item.category,
    kind: item.kind,
    subject: item.subject,
    body: item.body,
  }));
}

/** Los correos del pool con su categoría esperada (DP-06). */
export function loadPoolCases(root = process.cwd()): EvalCase[] {
  const emails = parse(emailsSchema, readJson(root, EMAILS_FILE), EMAILS_FILE);
  const { esperadas } = parse(
    poolExpectedSchema,
    readJson(root, POOL_EXPECTED_FILE),
    POOL_EXPECTED_FILE,
  );
  const withoutExpected = emails
    .map((email) => email.id)
    .filter((id) => !(id in esperadas));
  const ids = new Set(emails.map((email) => email.id));
  const withoutEmail = Object.keys(esperadas).filter((id) => !ids.has(id));
  if (withoutExpected.length > 0 || withoutEmail.length > 0) {
    throw new EvalDataError(
      `${POOL_EXPECTED_FILE}: no coincide con ${EMAILS_FILE}; sin categoría esperada: ${withoutExpected.join(", ") || "ninguno"}; sin correo: ${withoutEmail.join(", ") || "ninguno"}`,
    );
  }
  return emails.map((email) => ({
    id: email.id,
    expected: esperadas[email.id] as EvalCase["expected"],
    kind: null,
    subject: email.subject,
    body: email.body,
  }));
}
