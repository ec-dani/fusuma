import { CATEGORY_CODES } from "../../domain/categories";
import type {
  ClassificationResult,
  Classifier,
  ClassifierInput,
} from "./contract";
import { parseClassifierOutput } from "./schema";

export const FAKE_MODEL_ID = "fake/classifier";
export const FAKE_PROMPT_VERSION = "fake";
export const FAKE_DEFAULT_CONFIDENCE = 0.95;
const FAKE_REASON = "Clasificación del clasificador falso, solo para pruebas.";

/** Categoría determinista: suma de los códigos del asunto módulo 4 (DD-6). */
function defaultCategory(subject: string): (typeof CATEGORY_CODES)[number] {
  let sum = 0;
  for (const char of subject) sum += char.codePointAt(0) ?? 0;
  return CATEGORY_CODES[
    sum % CATEGORY_CODES.length
  ] as (typeof CATEGORY_CODES)[number];
}

function classifyDefault(input: ClassifierInput): ClassificationResult {
  const parsed = parseClassifierOutput({
    motivo: FAKE_REASON,
    categoria: defaultCategory(input.subject),
    confianza: FAKE_DEFAULT_CONFIDENCE,
  });
  if (!parsed.ok) {
    return {
      ok: false,
      error: "config_error",
      attempts: 1,
      latencyMs: 0,
      usage: { inputTokens: null, outputTokens: null },
      retryAfterMs: null,
    };
  }
  return {
    ok: true,
    ...parsed.value,
    modelId: FAKE_MODEL_ID,
    promptVersion: FAKE_PROMPT_VERSION,
    attempts: 1,
    latencyMs: 0,
    usage: { inputTokens: null, outputTokens: null },
  };
}

export function createFakeClassifier(): Classifier {
  return {
    async classify(input) {
      return classifyDefault(input);
    },
  };
}
