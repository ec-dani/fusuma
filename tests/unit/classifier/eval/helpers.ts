// Constructores de resultados para las pruebas de la evaluación.
import type { CategoryCode } from "../../../../src/domain/categories";
import type {
  ClassificationFailure,
  ClassificationSuccess,
  ClassifierErrorCode,
} from "../../../../src/server/classifier/contract";
import type { EvalOutcome } from "../../../../src/server/classifier/eval/types";

type SuccessOverrides = Partial<Omit<ClassificationSuccess, "ok">>;

export function success(
  category: CategoryCode,
  overrides: SuccessOverrides = {},
): ClassificationSuccess {
  return {
    ok: true,
    category,
    confidence: 0.9,
    reason: "Motivo de prueba para la evaluación.",
    modelId: "test/modelo",
    promptVersion: "test-v1",
    attempts: 1,
    latencyMs: 100,
    usage: { inputTokens: 10, outputTokens: 5 },
    ...overrides,
  };
}

export function failure(
  error: ClassifierErrorCode,
  overrides: Partial<Omit<ClassificationFailure, "ok" | "error">> = {},
): ClassificationFailure {
  return {
    ok: false,
    error,
    attempts: 1,
    latencyMs: 100,
    usage: { inputTokens: null, outputTokens: null },
    retryAfterMs: null,
    ...overrides,
  };
}

export function outcome(
  id: string,
  expected: CategoryCode,
  result: ClassificationSuccess | ClassificationFailure,
  kind: string | null = null,
): EvalOutcome {
  return { id, expected, kind, result };
}
