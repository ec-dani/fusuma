import type { ClassificationResult, ClassifyContext } from "./contract";

export type LogSink = (line: string) => void;

type AttemptEvent = {
  attempt: number;
  context: ClassifyContext;
  result: ClassificationResult;
};

const consoleSink: LogSink = (line) => console.info(line);

/** Escribe sin dejar que un destino roto afecte a la clasificación. */
function write(sink: LogSink, entry: Record<string, unknown>): void {
  try {
    sink(JSON.stringify(entry));
  } catch {
    // El log es de apoyo: su fallo no pierde la clasificación.
  }
}

/**
 * Función para `onAttempt` de los reintentos. Los campos son explícitos: nunca
 * se vuelca el resultado ni un error (SEC-13, TP-05).
 */
export function createAttemptLogger(
  config: { modelId: string; promptVersion: string },
  sink: LogSink = consoleSink,
): (event: AttemptEvent) => void {
  return ({ attempt, context, result }) => {
    write(sink, {
      event: "classifier.call",
      ticketId: context.ticketId,
      modelId: result.ok ? result.modelId : config.modelId,
      promptVersion: config.promptVersion,
      attempt,
      latencyMs: result.latencyMs,
      inputTokens: result.usage.inputTokens,
      outputTokens: result.usage.outputTokens,
      result: result.ok ? "ok" : "error",
      errorCode: result.ok ? null : result.error,
    });
  };
}

/** Función para `onWarnings` del intento real. */
export function createWarningLogger(
  config: { modelId: string },
  sink: LogSink = consoleSink,
): (types: string[], context: ClassifyContext) => void {
  return (types, context) => {
    write(sink, {
      event: "classifier.warning",
      ticketId: context.ticketId,
      modelId: config.modelId,
      types,
    });
  };
}
