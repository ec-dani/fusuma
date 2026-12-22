"use client";

// Tablero con movimiento de tarjetas (RF-18, AD-09, RNF-10): el cambio se ve al instante con
// `useOptimistic`; si el servidor lo rechaza, la tarjeta vuelve sola al terminar la transición y
// aparece un aviso. La acción llega como propiedad para que el componente no importe código de
// servidor. La lógica está en `board-moves.ts`.
import { useOptimistic, useState, useTransition } from "react";

import type { TicketStatus } from "../../domain/enums";
import type { BoardColumn } from "../../server/tickets/read/types";
import { Notice } from "../notice";
import { applyMove, runMove, type MoveAction } from "./board-moves";
import { BoardView } from "./board-view";
import { MoveMenu } from "./move-menu";

export function InteractiveBoard({
  columns,
  move,
}: {
  columns: BoardColumn[];
  move: MoveAction;
}) {
  const [optimistic, applyOptimistic] = useOptimistic(
    columns,
    (state, input: { ticketId: string; status: TicketStatus }) =>
      applyMove(state, input.ticketId, input.status),
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onMove(ticketId: string, status: TicketStatus) {
    setError(null);
    startTransition(async () => {
      applyOptimistic({ ticketId, status });
      const outcome = await runMove(move, columns, ticketId, status);
      if (!outcome.ok) setError(outcome.message);
    });
  }

  return (
    <>
      {error ? <Notice kind="error">{error}</Notice> : null}
      <BoardView
        columns={optimistic}
        renderCardActions={(card) =>
          card.status === null ? null : (
            <MoveMenu
              current={card.status}
              pending={pending}
              onMove={(status) => onMove(card.id, status)}
            />
          )
        }
      />
    </>
  );
}
