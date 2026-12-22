/**
 * Núcleo de las Server Actions de ingesta (T5-04, RF-25, SEC-06, SEC-07): importar el pool de
 * correos y reintentar la clasificación de un ticket. Recibe sus dependencias, así que no importa
 * Next, ni el cliente de sistema real, ni el clasificador real, y se prueba sin cookies.
 *
 * Orden fijo: primero la guarda, después la validación de la entrada, y solo entonces se crean el
 * cliente de sistema y el clasificador. Los errores internos nunca llevan detalle al usuario ni
 * contenido de correos al log.
 */
import { z } from "zod";
import {
  type DomainErrorCode,
  domainErrorMessage,
  GENERIC_ERROR_MESSAGE,
} from "../../domain/errors";
import type { Classifier } from "../classifier/contract";
import {
  type ImportDb,
  type ImportReport,
  importEmails,
} from "../tickets/import-emails";
import {
  type RetryDb,
  retryClassification,
} from "../tickets/retry-classification";
import type { ClassifyReport } from "../tickets/classify-tickets";

export type IngestGuard = () => Promise<
  { ok: true } | { ok: false; code: "forbidden" }
>;

export type IngestDeps = {
  authorize: IngestGuard;
  createDb: () => ImportDb & RetryDb;
  createClassifier: () => Classifier;
  loadPool: () => unknown;
  /** Una función permite leer la configuración después de la guarda. */
  concurrency: number | (() => number);
};

export type IngestError = DomainErrorCode | "internal_error";

export type IngestFailure = { ok: false; error: IngestError; message: string };
export type ImportAction = { ok: true; report: ImportReport } | IngestFailure;
export type RetryAction = { ok: true; report: ClassifyReport } | IngestFailure;

const ticketIdSchema = z.uuid();

function failure(error: IngestError): IngestFailure {
  return {
    ok: false,
    error,
    message:
      error === "internal_error"
        ? GENERIC_ERROR_MESSAGE
        : domainErrorMessage(error),
  };
}

async function allowed(authorize: IngestGuard): Promise<boolean> {
  try {
    return (await authorize()).ok;
  } catch {
    return false;
  }
}

/** Solo el código y el ámbito: nunca el mensaje de la base ni contenido de correos. */
function logInternal(scope: string, code: string): void {
  console.error(`[ingest] ${scope} falló: ${code}`);
}

function concurrencyOf(deps: IngestDeps): number {
  return typeof deps.concurrency === "function"
    ? deps.concurrency()
    : deps.concurrency;
}

export function createIngestActions(deps: IngestDeps) {
  async function importAction(): Promise<ImportAction> {
    if (!(await allowed(deps.authorize))) return failure("forbidden");
    try {
      const result = await importEmails(
        {
          db: deps.createDb(),
          classifier: deps.createClassifier(),
          concurrency: concurrencyOf(deps),
        },
        deps.loadPool(),
      );
      if (result.ok) return result;
      if (result.error === "invalid_input") return failure("invalid_input");
      logInternal("importEmails", result.error);
      return failure("internal_error");
    } catch (error) {
      logInternal(
        "importEmails",
        error instanceof Error ? error.name : "unknown",
      );
      return failure("internal_error");
    }
  }

  async function retryAction(ticketId: string): Promise<RetryAction> {
    if (!(await allowed(deps.authorize))) return failure("forbidden");
    if (!ticketIdSchema.safeParse(ticketId).success) {
      return failure("invalid_input");
    }
    try {
      const result = await retryClassification(
        {
          db: deps.createDb(),
          classifier: deps.createClassifier(),
          concurrency: concurrencyOf(deps),
        },
        ticketId,
      );
      if (result.ok) return result;
      if (result.error === "database_error") {
        logInternal("retryClassification", result.error);
        return failure("internal_error");
      }
      return failure(result.error);
    } catch (error) {
      logInternal(
        "retryClassification",
        error instanceof Error ? error.name : "unknown",
      );
      return failure("internal_error");
    }
  }

  return { importEmails: importAction, retryClassification: retryAction };
}
