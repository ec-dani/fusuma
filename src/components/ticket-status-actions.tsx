// Acciones del detalle según el rol (T6-07, RF-25). Solo «Reintentar» (DA-1: el selector de estado
// queda fuera). No pinta nada si el rol no puede usarlo.
import type { UserRole } from "@/domain/enums";
import type { TicketDetail } from "@/server/tickets/read/types";

import { RetryClassification } from "./retry-classification";
import { canRetry } from "./retry-classification-view";

export function StatusActions({
  ticket,
  role,
}: {
  ticket: TicketDetail;
  role: UserRole;
}) {
  if (!canRetry(ticket, role)) return null;
  return <RetryClassification ticketId={ticket.id} />;
}
