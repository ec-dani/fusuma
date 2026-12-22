/**
 * Ejecución de la evaluación: un caso cada vez, en orden y solo con asunto y
 * cuerpo (RF-07). Un `config_error` detiene el resto, igual que en un lote
 * (AI_SPECIFICATION §7). No importa AI SDK: recibe un `Classifier`.
 */
import type { CategoryCode } from "../../../domain/categories";
import { type Classifier, stopsBatch } from "../contract";
import type { LogSink } from "../log";
import type { EvalOutcome } from "./types";

export type EvalCase = {
  id: string;
  expected: CategoryCode;
  kind: string | null;
  subject: string;
  body: string;
};

export type RunResult = {
  outcomes: EvalOutcome[];
  interrupted: boolean;
  /** Casos que no llegaron a clasificarse por la interrupción. */
  unclassified: number;
};

export async function runEvaluation(
  cases: readonly EvalCase[],
  classifier: Classifier,
): Promise<RunResult> {
  const outcomes: EvalOutcome[] = [];
  let interrupted = false;
  for (const item of cases) {
    const result = await classifier.classify(
      { subject: item.subject, body: item.body },
      { ticketId: item.id },
    );
    outcomes.push({
      id: item.id,
      expected: item.expected,
      kind: item.kind,
      result,
    });
    if (!result.ok && stopsBatch(result.error)) {
      interrupted = true;
      break;
    }
  }
  return {
    outcomes,
    interrupted,
    unclassified: cases.length - outcomes.length,
  };
}

export type LogCollector = {
  /** Destino de log para `createClassifier`. */
  sink: LogSink;
  /** Avisos del SDK contados por tipo. */
  warningCounts(): Record<string, number>;
};

/** Cuenta los `classifier.warning` y reenvía las líneas `classifier.call` (sin contenido, SEC-13). */
export function createLogCollector(forward: LogSink): LogCollector {
  const counts: Record<string, number> = {};
  return {
    sink(line) {
      let entry: unknown;
      try {
        entry = JSON.parse(line);
      } catch {
        return;
      }
      if (typeof entry !== "object" || entry === null) return;
      const { event, types } = entry as { event?: unknown; types?: unknown };
      if (event === "classifier.call") {
        forward(line);
      } else if (event === "classifier.warning" && Array.isArray(types)) {
        for (const type of types) {
          if (typeof type === "string") counts[type] = (counts[type] ?? 0) + 1;
        }
      }
    },
    warningCounts: () => ({ ...counts }),
  };
}
