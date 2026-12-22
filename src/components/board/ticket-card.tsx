/**
 * Tarjeta del tablero (RF-17 a RF-19): asunto, remitente y fecha, con enlace al detalle y
 * la marca «Reasignado» en texto. Vista pura; React escapa los textos del correo (SEC-19).
 */
import { formatDateTime } from "../../domain/dates";
import type { TicketCard } from "../../server/tickets/read/types";

export function TicketCardView({ card }: { card: TicketCard }) {
  return (
    <li>
      <a href={`/tickets/${card.id}`}>{card.subject}</a>
      {card.reassignedUnseen && (
        <>
          {" "}
          <mark>Reasignado</mark>
        </>
      )}
      <p>{card.fromName}</p>
      <p>{formatDateTime(card.receivedAt)}</p>
    </li>
  );
}
