// Zona de acciones del detalle (T6-06 y T6-08, CA-8, CA-9, DD-9): reúne el hueco de T6-07 y la
// corrección de categoría. El selector solo se muestra al administrador y en tickets clasificados;
// no es una barrera de seguridad: `correctTicketCategory` exige `requireAdmin` (SEC-06).
import type { UserRole } from "@/domain/enums";
import type { TicketDetail } from "@/server/tickets/read/types";

import { CategoryCorrection } from "./category-correction";
import { StatusActions } from "./ticket-status-actions";

export function TicketActions({
  ticket,
  role,
}: {
  ticket: TicketDetail;
  role: UserRole;
}) {
  const canCorrect =
    role === "admin" &&
    ticket.classificationStatus === "classified" &&
    ticket.categoryCode !== null;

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
