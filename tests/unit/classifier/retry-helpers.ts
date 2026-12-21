import type {
  ClassificationFailure,
  ClassificationResult,
  ClassificationSuccess,
  Classifier,
  ClassifierErrorCode,
  ClassifierInput,
  ClassifyContext,
} from "../../../src/server/classifier/contract";

export const INPUT: ClassifierInput = { subject: "Asunto", body: "Cuerpo" };
export const CONTEXT: ClassifyContext = { ticketId: "t-1" };

export function success(
  overrides: Partial<ClassificationSuccess> = {},
): ClassificationSuccess {
  return {
    ok: true,
    category: "reservas",
    confidence: 0.9,
    reason: "Motivo suficientemente largo.",
    modelId: "x/y",
    promptVersion: "clasificador-v1",
    attempts: 1,
    latencyMs: 10,
    usage: { inputTokens: 1, outputTokens: 1 },
    ...overrides,
  };
}

export function failure(
  error: ClassifierErrorCode,
  overrides: Partial<ClassificationFailure> = {},
): ClassificationFailure {
  return {
    ok: false,
    error,
    attempts: 1,
    latencyMs: 10,
    usage: { inputTokens: null, outputTokens: null },
    retryAfterMs: null,
    ...overrides,
  };
}

/** Un intento que devuelve los resultados en orden y cuenta sus llamadas. */
export function scripted(results: ClassificationResult[]) {
  const calls: Array<[ClassifierInput, ClassifyContext]> = [];
  const attempt: Classifier = {
    async classify(input, context) {
      calls.push([input, context]);
      const next = results[Math.min(calls.length - 1, results.length - 1)];
      if (next === undefined) throw new Error("sin resultados");
      return next;
    },
  };
  return { attempt, calls };
}

/** Espera, azar y reloj falsos: el reloj avanza lo que se espera. */
export function fakeDeps(random = 0) {
  const waits: number[] = [];
  let clock = 0;
  return {
    waits,
    deps: {
      sleep: async (ms: number) => {
        waits.push(ms);
        clock += ms;
      },
      random: () => random,
      now: () => clock,
    },
  };
}
