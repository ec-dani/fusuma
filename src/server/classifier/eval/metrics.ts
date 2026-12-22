/**
 * Métricas del informe de evaluación (AI_SPECIFICATION §9). Puras: sin red, sin
 * reloj y sin texto de correos. Un resultado con error cuenta como no acertado.
 */
import { CATEGORY_CODES, type CategoryCode } from "../../../domain/categories";
import type { ClassifierErrorCode } from "../contract";
import type { EvalOutcome } from "./types";

export type MetricsOptions = {
  /** Una confianza estrictamente menor que este valor es «señalada». */
  lowConfidenceThreshold: number;
  priceInPerMillion?: number;
  priceOutPerMillion?: number;
};

export type ConfusionRow = Record<CategoryCode | "error", number>;

export type EvalFailure = {
  id: string;
  expected: CategoryCode;
  /** La categoría obtenida o el código de error. */
  got: string;
};

export type EvalMetrics = {
  total: number;
  correct: number;
  /** Porcentaje con dos decimales. El criterio compara `correct` y `total`, no este valor. */
  accuracy: number;
  successes: number;
  confusion: Record<CategoryCode, ConfusionRow>;
  failures: EvalFailure[];
  flagged: { count: number; percent: number };
  invalidOutputs: number;
  retries: number;
  errorCounts: Partial<Record<ClassifierErrorCode, number>>;
  latency: { p50: number | null; p95: number | null };
  tokens: { input: number; output: number; missing: number };
  costUsd: number | null;
};

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function percentage(part: number, whole: number, decimals: number): number {
  return whole === 0 ? 0 : round((100 * part) / whole, decimals);
}

/** Percentil por rango más cercano, con enteros: `ordenado[ceil(p · n / 100) − 1]`. */
function nearestRank(
  sorted: readonly number[],
  percentile: number,
): number | null {
  if (sorted.length === 0) return null;
  const rank = Math.ceil((percentile * sorted.length) / 100);
  return sorted[Math.max(rank, 1) - 1] ?? null;
}

function emptyRow(): ConfusionRow {
  return { reservas: 0, facturacion: 0, incidencias: 0, acceso: 0, error: 0 };
}

export function computeMetrics(
  outcomes: readonly EvalOutcome[],
  options: MetricsOptions,
): EvalMetrics {
  const confusion = Object.fromEntries(
    CATEGORY_CODES.map((code) => [code, emptyRow()]),
  ) as Record<CategoryCode, ConfusionRow>;
  const failures: EvalFailure[] = [];
  const errorCounts: Partial<Record<ClassifierErrorCode, number>> = {};
  const latencies: number[] = [];
  const tokens = { input: 0, output: 0, missing: 0 };
  let correct = 0;
  let successes = 0;
  let flagged = 0;
  let retries = 0;

  for (const { id, expected, result } of outcomes) {
    retries += result.attempts - 1;
    if (result.ok) {
      successes += 1;
      confusion[expected][result.category] += 1;
      latencies.push(result.latencyMs);
      if (result.confidence < options.lowConfidenceThreshold) flagged += 1;
      if (result.category === expected) {
        correct += 1;
      } else {
        failures.push({ id, expected, got: result.category });
      }
    } else {
      confusion[expected].error += 1;
      errorCounts[result.error] = (errorCounts[result.error] ?? 0) + 1;
      failures.push({ id, expected, got: result.error });
    }
    const { inputTokens, outputTokens } = result.usage;
    if (inputTokens === null || outputTokens === null) {
      tokens.missing += 1;
    } else {
      tokens.input += inputTokens;
      tokens.output += outputTokens;
    }
  }

  const sorted = [...latencies].sort((a, b) => a - b);
  const { priceInPerMillion, priceOutPerMillion } = options;
  const costUsd =
    priceInPerMillion === undefined || priceOutPerMillion === undefined
      ? null
      : (tokens.input * priceInPerMillion +
          tokens.output * priceOutPerMillion) /
        1_000_000;

  return {
    total: outcomes.length,
    correct,
    accuracy: percentage(correct, outcomes.length, 2),
    successes,
    confusion,
    failures,
    flagged: { count: flagged, percent: percentage(flagged, successes, 1) },
    invalidOutputs: errorCounts.invalid_output ?? 0,
    retries,
    errorCounts,
    latency: { p50: nearestRank(sorted, 50), p95: nearestRank(sorted, 95) },
    tokens,
    costUsd,
  };
}
