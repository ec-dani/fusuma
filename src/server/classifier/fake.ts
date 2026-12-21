import { CATEGORY_CODES, type CategoryCode } from "../../domain/categories";
import {
  CLASSIFIER_ERROR_CODES,
  type ClassificationFailure,
  type ClassificationResult,
  type Classifier,
  type ClassifierErrorCode,
  type ClassifierInput,
  type ClassifyContext,
} from "./contract";
import { parseClassifierOutput } from "./schema";

export const FAKE_MODEL_ID = "fake/classifier";
export const FAKE_PROMPT_VERSION = "fake";
export const FAKE_DEFAULT_CONFIDENCE = 0.95;
const FAKE_REASON = "Clasificación del clasificador falso, solo para pruebas.";

/** Regla de éxito (categoría) o de error (código), contrato C-07. */
export type FakeRule =
  | { category: CategoryCode; confidence?: number; reason?: string }
  | { error: ClassifierErrorCode; retryAfterMs?: number };

export type FakeScenario = {
  default?: FakeRule;
  bySubject?: Record<string, FakeRule>;
  byTicketId?: Record<string, FakeRule>;
};

const NO_USAGE = { inputTokens: null, outputTokens: null } as const;

function failure(
  error: ClassifierErrorCode,
  retryAfterMs: number | null = null,
): ClassificationFailure {
  return {
    ok: false,
    error,
    attempts: 1,
    latencyMs: 0,
    usage: { ...NO_USAGE },
    retryAfterMs,
  };
}

/** Categoría determinista: suma de los códigos del asunto módulo 4 (DD-6). */
function defaultCategory(subject: string): CategoryCode {
  let sum = 0;
  for (const char of subject) sum += char.codePointAt(0) ?? 0;
  return CATEGORY_CODES[sum % CATEGORY_CODES.length] as CategoryCode;
}

function isCategory(value: string): value is CategoryCode {
  return (CATEGORY_CODES as readonly string[]).includes(value);
}

function isErrorCode(value: string): value is ClassifierErrorCode {
  return (CLASSIFIER_ERROR_CODES as readonly string[]).includes(value);
}

/** `[fake:category=acceso;confidence=0.62]` o `[fake:error=timeout]`. */
const MARKER = /\[fake:([^\]]*)\]/;
const MARKER_KEYS = ["category", "confidence", "error"];

type Picked = FakeRule | "invalid" | null;

/** `null` si el asunto no lleva marcador; uno mal escrito es `"invalid"`. */
function markerRule(subject: string): Picked {
  const match = MARKER.exec(subject);
  if (match === null) return null;
  const pairs = new Map<string, string>();
  for (const part of (match[1] ?? "").split(";")) {
    const [key, value] = part.split("=");
    if (
      key === undefined ||
      value === undefined ||
      pairs.has(key) ||
      !MARKER_KEYS.includes(key)
    ) {
      return "invalid";
    }
    pairs.set(key, value);
  }
  const category = pairs.get("category");
  const error = pairs.get("error");
  const confidence = pairs.get("confidence");
  if (error !== undefined) {
    return category === undefined &&
      confidence === undefined &&
      isErrorCode(error)
      ? { error }
      : "invalid";
  }
  if (category === undefined || !isCategory(category)) return "invalid";
  return confidence === undefined
    ? { category }
    : { category, confidence: Number(confidence) };
}

function pickRule(
  scenario: FakeScenario,
  input: ClassifierInput,
  context: ClassifyContext,
): Picked {
  const byTicket =
    context.ticketId === null
      ? undefined
      : scenario.byTicketId?.[context.ticketId];
  return (
    byTicket ??
    scenario.bySubject?.[input.subject] ??
    markerRule(input.subject) ??
    scenario.default ??
    null
  );
}

function success(
  category: CategoryCode,
  confidence: number,
  reason: string,
): ClassificationResult {
  const parsed = parseClassifierOutput({
    motivo: reason,
    categoria: category,
    confianza: confidence,
  });
  if (!parsed.ok) return failure("config_error");
  return {
    ok: true,
    ...parsed.value,
    modelId: FAKE_MODEL_ID,
    promptVersion: FAKE_PROMPT_VERSION,
    attempts: 1,
    latencyMs: 0,
    usage: { ...NO_USAGE },
  };
}

function apply(rule: Picked, input: ClassifierInput): ClassificationResult {
  if (rule === "invalid") return failure("config_error");
  if (rule === null) {
    return success(
      defaultCategory(input.subject),
      FAKE_DEFAULT_CONFIDENCE,
      FAKE_REASON,
    );
  }
  if ("error" in rule) {
    return isErrorCode(rule.error)
      ? failure(rule.error, rule.retryAfterMs ?? null)
      : failure("config_error");
  }
  return success(
    rule.category,
    rule.confidence ?? FAKE_DEFAULT_CONFIDENCE,
    rule.reason ?? FAKE_REASON,
  );
}

export function createFakeClassifier(scenario: FakeScenario = {}): Classifier {
  return {
    async classify(input, context) {
      return apply(pickRule(scenario, input, context), input);
    },
  };
}
