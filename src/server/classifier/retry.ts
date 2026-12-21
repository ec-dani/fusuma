import {
  isRetryableError,
  type Classifier,
  type ClassificationResult,
} from "./contract";

/** Llamadas máximas por ticket (AI_SPECIFICATION §7). */
export const MAX_ATTEMPTS = 3;
/** Espera base antes del 2.º y del 3.º intento. */
export const BASE_WAITS_MS = [1000, 3000] as const;
/** Variación aleatoria máxima añadida a cada espera (exclusiva). */
export const JITTER_MS = 500;

export type RetryDeps = {
  sleep: (ms: number) => Promise<void>;
  random: () => number;
  now: () => number;
};

export function withRetries(attempt: Classifier, deps: RetryDeps): Classifier {
  return {
    async classify(input, context) {
      let result: ClassificationResult;
      let attempts = 0;
      for (;;) {
        result = await attempt.classify(input, context);
        attempts += 1;
        if (
          result.ok ||
          !isRetryableError(result.error) ||
          attempts >= MAX_ATTEMPTS
        ) {
          return { ...result, attempts };
        }
        const base = BASE_WAITS_MS[attempts - 1] ?? 0;
        await deps.sleep(base + Math.floor(deps.random() * JITTER_MS));
      }
    },
  };
}
