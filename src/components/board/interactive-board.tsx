"use client";

// Tablero con movimiento de tarjetas (RF-18, AD-09, RNF-10): el cambio se ve al instante con
// `useOptimistic`; si el servidor lo rechaza, la tarjeta vuelve sola al terminar la transición y
// aparece un aviso. La acción llega como propiedad para que el componente no importe código de
// servidor. La lógica está en `board-moves.ts`.
import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";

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
  // La tarjeta cambia de columna y se vuelve a montar: el botón que tenía el foco desaparece.
  // Al terminar el movimiento (con éxito o no) se devuelve el foco al botón de esa tarjeta.
  const focusTicket = useRef<string | null>(null);

  useEffect(() => {
    if (pending || focusTicket.current === null) return;
    const id = focusTicket.current;
    focusTicket.current = null;
    document.querySelector<HTMLElement>(`[data-move-toggle="${id}"]`)?.focus();
  }, [pending, optimistic]);

  function onMove(ticketId: string, status: TicketStatus) {
    setError(null);
    focusTicket.current = ticketId;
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
              ticketId={card.id}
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
