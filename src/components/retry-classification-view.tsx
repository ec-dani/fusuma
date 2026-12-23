// Reintentar la clasificación desde el detalle (T6-07, RF-25, AT-10). Vista y lógica puras (DD-5):
// el envoltorio de cliente (`retry-classification.tsx`) solo une la acción con el refresco. El botón
// oculto no es una barrera: `retryClassification` exige `requireAdmin` (SEC-06).
import type { UserRole } from "@/domain/enums";
import { GENERIC_ERROR_MESSAGE } from "@/domain/errors";
import type { TicketDetail } from "@/server/tickets/read/types";

import { Notice } from "./notice";

export const NOT_CLASSIFIED_MESSAGE =
  "No se ha podido clasificar el ticket. Inténtalo de nuevo.";

/** Forma mínima de la acción: solo lo que esta vista lee del informe (sin ids ni motivos). */
export type RetryAction = (
  ticketId: string,
) => Promise<
  { ok: true; report: { classified: number } } | { ok: false; message: string }
>;

export type RetryOutcome =
  | { kind: "done" }
  | { kind: "info"; message: string }
  | { kind: "error"; message: string };

export type RetryNotice = { kind: "info" | "error"; message: string };

export function canRetry(
  ticket: Pick<TicketDetail, "classificationStatus" | "unclassified">,
  role: UserRole,
): boolean {
  return role === "admin" && ticket.unclassified;
}

/**
 * Llama a la acción y la traduce a un aviso. Un rechazo da el mensaje del catálogo y una excepción
 * el genérico; nunca ids, motivos del corte ni contenido de correos (SEC-13).
 */
export async function runRetry(
  action: RetryAction,
  ticketId: string,
): Promise<RetryOutcome> {
  try {
    const result = await action(ticketId);
    if (!result.ok) return { kind: "error", message: result.message };
    return result.report.classified > 0
      ? { kind: "done" }
      : { kind: "info", message: NOT_CLASSIFIED_MESSAGE };
  } catch {
    return { kind: "error", message: GENERIC_ERROR_MESSAGE };
  }
}

export function RetryClassificationView({
  pending,
  notice,
  onRetry,
}: {
  pending: boolean;
  notice: RetryNotice | null;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {notice ? <Notice kind={notice.kind}>{notice.message}</Notice> : null}
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        onClick={onRetry}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? (
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            focusable="false"
            className="size-4 animate-spin"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M10 2a8 8 0 1 1-8 8" strokeLinecap="round" />
          </svg>
        ) : null}
        {pending ? "Reintentando…" : "Reintentar clasificación"}
      </button>
    </div>
  );
}
