// Zona de acciones del detalle (T6-06 y T6-08, CA-8, CA-9, DD-9): reúne el hueco de T6-07 y la
// corrección de categoría. El selector solo se muestra al administrador y en tickets clasificados;
// no es una barrera de seguridad: `correctTicketCategory` exige `requireAdmin` (SEC-06).
import type { UserRole } from "@/domain/enums";
import type { TicketDetail } from "@/server/tickets/read/types";

import { CategoryCorrection } from "./category-correction";
import { canRetry } from "./retry-classification-view";
import { StatusActions } from "./ticket-status-actions";

function canCorrectCategory(ticket: TicketDetail, role: UserRole): boolean {
  return (
    role === "admin" &&
    ticket.classificationStatus === "classified" &&
    ticket.categoryCode !== null
  );
}

/** Si la zona de acciones pinta algo para este rol y ticket (CHG-016: su tarjeta se omite si no). */
export function hasTicketActions(
  ticket: TicketDetail,
  role: UserRole,
): boolean {
  return canRetry(ticket, role) || canCorrectCategory(ticket, role);
}

export function TicketActions({
  ticket,
  role,
}: {
  ticket: TicketDetail;
  role: UserRole;
}) {
  const canCorrect = canCorrectCategory(ticket, role);

  return (
    <>
      <StatusActions ticket={ticket} role={role} />
      {canCorrect && ticket.categoryCode !== null ? (
        <CategoryCorrection
          ticketId={ticket.id}
          current={ticket.categoryCode}
          status={ticket.status}
        />
      ) : null}
    </>
  );
}
