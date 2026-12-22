/**
 * Servicio de importación de correos (T5-02, ARCHITECTURE §5.1, AD-06, AD-07).
 *
 * Valida el fichero, importa con `import_email_tickets` y clasifica los tickets pendientes de
 * origen `email` con el servicio de T5-01. Sin Next ni `server-only`: lo usan también los scripts.
 * Nunca registra asunto, cuerpo ni respuestas del modelo (SEC-13) ni devuelve el detalle de un error.
 */
import type { Classifier } from "../classifier/contract";
import {
  classifyTickets,
  type ClassifyReport,
  type SystemRpc,
  type TicketToClassify,
} from "./classify-tickets";
import { EmailPoolError, parseEmailPool } from "./email-pool-schema";

/** Lectura de los tickets que siguen sin clasificar (DA-1). */
export type PendingTickets = {
  listPendingEmailTickets(): PromiseLike<{
    data: TicketToClassify[] | null;
    error: { message: string; code?: string } | null;
  }>;
};

export type ImportDb = SystemRpc & PendingTickets;

export type ImportDeps = {
  db: ImportDb;
  classifier: Classifier;
  /** `CLASSIFIER_CONCURRENCY` (C-03). */
  concurrency: number;
  now?: () => number;
};

/** Informe de importación (C-10): lo del lote, lo de la clasificación y la duración total. */
export type ImportReport = ClassifyReport & {
  read: number;
  created: number;
  skipped: number;
};

export type ImportResult =
  | { ok: true; report: ImportReport }
  | { ok: false; error: "invalid_input" | "database_error" };

type ImportedRow = { external_id: string; created: boolean };

export async function importEmails(
  deps: ImportDeps,
  rawEmails: unknown,
): Promise<ImportResult> {
  const now = deps.now ?? Date.now;
  const startedAt = now();

  let emails;
  try {
    emails = parseEmailPool(rawEmails);
  } catch (error) {
    if (error instanceof EmailPoolError) {
      return { ok: false, error: "invalid_input" };
    }
    throw error;
  }

  const imported = await deps.db.rpc("import_email_tickets", {
    p_emails: emails.map(({ id, ...rest }) => ({ external_id: id, ...rest })),
  });
  if (imported.error || !Array.isArray(imported.data)) {
    return { ok: false, error: "database_error" };
  }
  const rows = imported.data as ImportedRow[];

  // Todos los pendientes de origen `email`, también los de un corte anterior (DD-3, RF-14).
  const pending = await deps.db.listPendingEmailTickets();
  if (pending.error || !pending.data) {
    return { ok: false, error: "database_error" };
  }

  const classification = await classifyTickets(
    {
      db: deps.db,
      classifier: deps.classifier,
      concurrency: deps.concurrency,
    },
    pending.data,
  );

  const created = rows.filter((row) => row.created).length;
  return {
    ok: true,
    report: {
      ...classification,
      read: emails.length,
      created,
      skipped: rows.length - created,
      durationMs: now() - startedAt,
    },
  };
}
