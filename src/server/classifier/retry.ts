import {
  isRetryableError,
  type ClassificationFailure,
  type ClassificationResult,
  type Classifier,
  type ClassifierInput,
  type ClassifyContext,
  type TokenUsage,
} from "./contract";

/** Llamadas máximas por ticket (AI_SPECIFICATION §7). */
export const MAX_ATTEMPTS = 3;
/** Espera base antes del 2.º y del 3.º intento. */
export const BASE_WAITS_MS = [1000, 3000] as const;
/** Variación aleatoria máxima añadida a la espera de la política (exclusiva). */
export const JITTER_MS = 500;
/** Un `retry-after` mayor que esto no se espera: no se reintenta (DA-2). */
export const MAX_RETRY_AFTER_MS = 3000;

export type AttemptInfo = {
  attempt: number;
  context: ClassifyContext;
  result: ClassificationResult;
};

export type RetryDeps = {
  sleep: (ms: number) => Promise<void>;
  random: () => number;
  now: () => number;
  /** Se llama tras cada intento (alimenta el log); si lanza, se ignora. */
  onAttempt?: (info: AttemptInfo) => void;
};

/** `retry-after` solo cuenta con `rate_limited` y si es un número finito y no negativo. */
function usableRetryAfter(result: ClassificationResult): number | null {
  if (result.ok || result.error !== "rate_limited") return null;
  const value = result.retryAfterMs;
  return value !== null && Number.isFinite(value) && value >= 0 ? value : null;
}

function addCounter(a: number | null, b: number | null): number | null {
  return a === null || b === null ? null : a + b;
}

function addUsage(a: TokenUsage, b: TokenUsage): TokenUsage {
  return {
    inputTokens: addCounter(a.inputTokens, b.inputTokens),
    outputTokens: addCounter(a.outputTokens, b.outputTokens),
  };
}

/** Una excepción es `provider_error`; su texto no se copia (RN-09, SEC-13). */
async function runAttempt(
  attempt: Classifier,
  input: ClassifierInput,
  context: ClassifyContext,
): Promise<ClassificationResult> {
  try {
    return await attempt.classify(input, context);
  } catch {
    const failed: ClassificationFailure = {
      ok: false,
      error: "provider_error",
      attempts: 1,
      latencyMs: 0,
      usage: { inputTokens: null, outputTokens: null },
      retryAfterMs: null,
    };
    return failed;
  }
}

function notify(deps: RetryDeps, info: AttemptInfo): void {
  try {
    deps.onAttempt?.(info);
  } catch {
    // Un fallo del log no puede perder la clasificación.
  }
}

export function withRetries(attempt: Classifier, deps: RetryDeps): Classifier {
  return {
    async classify(input, context) {
      const startedAt = deps.now();
      let attempts = 0;
      let calls = 0;
      let usage: TokenUsage = { inputTokens: 0, outputTokens: 0 };
      for (;;) {
        const result = await runAttempt(attempt, input, context);
        calls += 1;
        notify(deps, { attempt: calls, context, result });
        attempts += result.attempts;
        usage = addUsage(usage, result.usage);
        const policyWait =
          (BASE_WAITS_MS[Math.min(calls, MAX_ATTEMPTS) - 1] ?? 0) +
          Math.floor(deps.random() * JITTER_MS);
        const retryAfter = usableRetryAfter(result);
        const done =
          result.ok ||
          !isRetryableError(result.error) ||
          calls >= MAX_ATTEMPTS ||
          (retryAfter !== null && retryAfter > MAX_RETRY_AFTER_MS);
        if (done) {
          return {
            ...result,
            attempts,
            usage,
            latencyMs: deps.now() - startedAt,
          };
        }
        await deps.sleep(Math.max(policyWait, retryAfter ?? 0));
      }
    },
  };
}
