/**
 * Servicio de clasificación de tickets (T5-01, ARCHITECTURE §5.1 y §5.2, AD-06, AD-07).
 *
 * Sin Next ni `server-only`: lo usan también los scripts. Recibe el cliente de sistema (a través
 * de un puerto mínimo) y el clasificador por inyección, y nunca registra asunto, cuerpo ni
 * respuestas del modelo (SEC-13).
 */
import {
  stopsBatch,
  toClassifierInput,
  type Classifier,
  type ClassifierErrorCode,
} from "../classifier/contract";

/** Lo que el servicio necesita del cliente de sistema: llamar a una función de Postgres. */
export type SystemRpc = {
  rpc(
    name:
      | "apply_ticket_classification"
      | "record_classification_failure"
      | "import_email_tickets",
    args: Record<string, unknown>,
  ): PromiseLike<{
    data: unknown;
    error: { message: string; code?: string } | null;
  }>;
};

/** Un ticket por clasificar; puede traer más campos, pero al modelo solo llegan asunto y cuerpo. */
export type TicketToClassify = {
  id: string;
  subject: string;
  body: string;
};

export type ClassifyDeps = {
  db: SystemRpc;
  classifier: Classifier;
  /** `CLASSIFIER_CONCURRENCY` (C-03). */
  concurrency: number;
  /** Reloj en milisegundos; se inyecta para medir la duración sin esperas reales. */
  now?: () => number;
};

export type ClassifyReport = {
  classified: number;
  failed: number;
  /** `apply` devolvió `false`: otro proceso lo había clasificado antes. */
  alreadyClassified: number;
  /** La base devolvió un error al guardar: el ticket queda como estaba (DA-5). */
  notSaved: number;
  /** No se empezaron porque el lote se detuvo. */
  notAttempted: number;
  /** Código que detuvo el lote, o `null`. */
  stoppedBy: ClassifierErrorCode | null;
  durationMs: number;
};

type Outcome =
  | "classified"
  | "failed"
  | "alreadyClassified"
  | "notSaved"
  | { stopped: ClassifierErrorCode };

async function classifyOne(
  deps: ClassifyDeps,
  ticket: TicketToClassify,
): Promise<Outcome> {
  const result = await deps.classifier.classify(toClassifierInput(ticket), {
    ticketId: ticket.id,
  });

  if (result.ok) {
    const saved = await deps.db.rpc("apply_ticket_classification", {
      p_ticket_id: ticket.id,
      p_category: result.category,
      p_confidence: result.confidence,
      p_reason: result.reason,
      p_model_id: result.modelId,
      p_prompt_version: result.promptVersion,
      p_attempts: result.attempts,
    });
    if (saved.error) return "notSaved";
    return saved.data === true ? "classified" : "alreadyClassified";
  }

  // Un error de configuración detiene el lote y no es culpa del ticket: no se registra como fallido (DA-4).
  if (stopsBatch(result.error)) return { stopped: result.error };

  const saved = await deps.db.rpc("record_classification_failure", {
    p_ticket_id: ticket.id,
    p_error_code: result.error,
    p_attempts: result.attempts,
  });
  return saved.error ? "notSaved" : "failed";
}

export async function classifyTickets(
  deps: ClassifyDeps,
  tickets: readonly TicketToClassify[],
): Promise<ClassifyReport> {
  const now = deps.now ?? Date.now;
  const startedAt = now();
  const report: ClassifyReport = {
    classified: 0,
    failed: 0,
    alreadyClassified: 0,
    notSaved: 0,
    notAttempted: 0,
    stoppedBy: null,
    durationMs: 0,
  };

  // Trabajadores que toman el siguiente ticket de la lista: nunca hay más de `concurrency` en vuelo (DD-5).
  let next = 0;
  const worker = async () => {
    while (report.stoppedBy === null && next < tickets.length) {
      const ticket = tickets[next];
      next += 1;
      if (!ticket) continue;
      const outcome = await classifyOne(deps, ticket);
      if (typeof outcome === "string") report[outcome] += 1;
      else report.stoppedBy ??= outcome.stopped;
    }
  };
  const workers = Math.max(1, Math.min(deps.concurrency, tickets.length));
  await Promise.all(Array.from({ length: workers }, worker));

  // Todo lo que no se resolvió (el ticket de la detención y los que no llegaron a empezar) sigue pendiente.
  report.notAttempted =
    tickets.length -
    (report.classified +
      report.failed +
      report.alreadyClassified +
      report.notSaved);
  report.durationMs = now() - startedAt;
  return report;
}
