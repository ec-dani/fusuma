/**
 * Tablero de solo lectura (RF-17): una columna por estado en el orden de `BOARD_COLUMNS`
 * con su recuento. Vista pura sobre el resultado de `getBoard` (C-08).
 */
import type { ReactNode } from "react";

import { BOARD_COLUMNS } from "../../domain/board";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type { BoardColumn, TicketCard } from "../../server/tickets/read/types";
import { TicketCardView } from "./ticket-card";

export function BoardView({
  columns,
  renderCardActions,
}: {
  columns: BoardColumn[];
  renderCardActions?: (card: TicketCard) => ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      {BOARD_COLUMNS.map((status) => {
        const cards =
          columns
            .find((column) => column.status === status)
            ?.tickets.filter((card) => card.status !== null) ?? [];
        return (
          <section key={status} aria-labelledby={`column-${status}`}>
            <h2 id={`column-${status}`}>
              {TICKET_STATUS_LABELS[status]} ({cards.length})
            </h2>
            {cards.length === 0 ? (
              <p>Sin tickets</p>
            ) : (
              <ul>
                {cards.map((card) => (
                  <TicketCardView
                    key={card.id}
                    card={card}
                    actions={renderCardActions?.(card)}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
