/**
 * Lógica pura del movimiento de tarjetas (RF-18, AD-09, RNF-10): el cambio optimista y la
 * llamada a la acción con reversión. Sin React ni Next: se prueba sin navegador. La
 * interfaz la usa `InteractiveBoard`.
 */
import type { ActionResult } from "../../domain/action-result";
import { BOARD_COLUMNS } from "../../domain/board";
import type { TicketStatus } from "../../domain/enums";
import { GENERIC_ERROR_MESSAGE } from "../../domain/errors";
import type { BoardColumn, TicketCard } from "../../server/tickets/read/types";

export type MoveInput = { ticketId: string; status: TicketStatus };
export type MoveAction = (input: MoveInput) => Promise<ActionResult<boolean>>;

export type MoveOutcome =
  { ok: true; skipped: boolean } | { ok: false; message: string };

/** Mismo orden que `getBoard`: recepción descendente y, a igualdad, id descendente. */
function isBefore(a: TicketCard, b: TicketCard): boolean {
  if (a.receivedAt !== b.receivedAt) return a.receivedAt > b.receivedAt;
  return a.id > b.id;
}

function findCard(
  columns: readonly BoardColumn[],
  ticketId: string,
): TicketCard | undefined {
  for (const column of columns) {
    const found = column.tickets.find((ticket) => ticket.id === ticketId);
    if (found) return found;
  }
  return undefined;
}

/**
 * Devuelve el tablero con la tarjeta en la columna destino. Si no hay nada que mover (la
 * tarjeta no existe, ya está ahí o la columna no está) devuelve el mismo objeto.
 */
export function applyMove(
  columns: BoardColumn[],
  ticketId: string,
  status: TicketStatus,
): BoardColumn[] {
  const card = findCard(columns, ticketId);
  if (!card || card.status === status) return columns;
  if (!columns.some((column) => column.status === status)) return columns;

  const moved: TicketCard = { ...card, status };
  return columns.map((column) => {
    if (column.status === status) {
      const rest = column.tickets.filter((t) => t.id !== ticketId);
      const index = rest.findIndex((t) => !isBefore(t, moved));
      const tickets =
        index === -1
          ? [...rest, moved]
          : [...rest.slice(0, index), moved, ...rest.slice(index)];
      return { ...column, tickets };
    }
    return {
      ...column,
      tickets: column.tickets.filter((t) => t.id !== ticketId),
    };
  });
}

/**
 * Llama a la acción si hay algo que mover. Un rechazo o una excepción vuelven como aviso sin
 * ids ni contenido de correos (SEC-13, SEC-14): solo el mensaje del catálogo o el genérico.
 */
export async function runMove(
  move: MoveAction,
  columns: BoardColumn[],
  ticketId: string,
  status: TicketStatus,
): Promise<MoveOutcome> {
  if (applyMove(columns, ticketId, status) === columns) {
    return { ok: true, skipped: true };
  }
  try {
    const result = await move({ ticketId, status });
    if (!result.ok) return { ok: false, message: result.message };
    return { ok: true, skipped: false };
  } catch {
    return { ok: false, message: GENERIC_ERROR_MESSAGE };
  }
}

/**
 * Decide qué movimiento pide soltar una tarjeta arrastrada (CHG-016, TP-25). Devuelve `null` si
 * no hay nada que mover: destino fuera de una columna o desconocido, la misma columna, una
 * tarjeta sin estado o un movimiento en curso. El movimiento se hace después con `runMove`, igual
 * que desde el menú «Mover a…».
 */
export function resolveDrop({
  ticketId,
  from,
  to,
  pending,
}: {
  ticketId: string;
  from: TicketStatus | null;
  to: string | null;
  pending: boolean;
}): MoveInput | null {
  if (pending || from === null || to === null || to === from) return null;
  const status = BOARD_COLUMNS.find((column) => column === to);
  return status ? { ticketId, status } : null;
}
