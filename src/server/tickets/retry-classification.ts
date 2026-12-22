/**
 * Reintento de la clasificación de un ticket sin clasificar (T5-04, RF-25, DD-7).
 *
 * Solo acepta tickets `pending` o `failed`: lee el estado, y si procede reutiliza el servicio de
 * clasificación (T5-01) con un solo ticket. Sin Next ni `server-only`. No devuelve detalle de errores.
 */
import type { Classifier } from "../classifier/contract";
import {
  classifyTickets,
  type ClassifyReport,
  type SystemRpc,
} from "./classify-tickets";

export type TicketState = {
  id: string;
  subject: string;
  body: string;
  classification_status: "pending" | "classified" | "failed";
};

/** Lectura del estado de un ticket (DD-1); `null` si no existe. */
export type TicketStatePort = {
  getTicketState(id: string): PromiseLike<{
    data: TicketState | null;
    error: { message: string; code?: string } | null;
  }>;
};

export type RetryDb = SystemRpc & TicketStatePort;

export type RetryDeps = {
  db: RetryDb;
  classifier: Classifier;
  concurrency: number;
};

export type RetryResult =
  | { ok: true; report: ClassifyReport }
  | {
      ok: false;
      error:
        "ticket_not_found" | "ticket_already_classified" | "database_error";
    };

export async function retryClassification(
  deps: RetryDeps,
  ticketId: string,
): Promise<RetryResult> {
  const found = await deps.db.getTicketState(ticketId);
  if (found.error) return { ok: false, error: "database_error" };
  const ticket = found.data;
  if (!ticket) return { ok: false, error: "ticket_not_found" };
  if (ticket.classification_status === "classified") {
    return { ok: false, error: "ticket_already_classified" };
  }

  const report = await classifyTickets(
    {
      db: deps.db,
      classifier: deps.classifier,
      concurrency: deps.concurrency,
    },
    [{ id: ticket.id, subject: ticket.subject, body: ticket.body }],
  );
  return { ok: true, report };
}
