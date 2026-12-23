import { describe, expect, it, vi } from "vitest";
import {
  applyMove,
  resolveDrop,
  runMove,
} from "../../../../src/components/board/board-moves";
import { GENERIC_ERROR_MESSAGE } from "../../../../src/domain/errors";
import type {
  BoardColumn,
  TicketCard,
} from "../../../../src/server/tickets/read/types";

const card = (
  n: number,
  receivedAt: string,
  status: TicketCard["status"] = "new",
): TicketCard => ({
  id: `${n}${n}${n}${n}${n}${n}${n}${n}-1111-4111-8111-111111111111`,
  subject: `Asunto ${n}`,
  fromName: "Ana Ruiz",
  receivedAt,
  categoryCode: "reservas",
  status,
  reassignedUnseen: false,
});

const A = card(1, "2026-01-15T12:00:00Z");
const B = card(2, "2026-01-14T12:00:00Z");
const C = card(3, "2026-01-16T12:00:00Z", "in_progress");
const D = card(4, "2026-01-10T12:00:00Z", "in_progress");

const board = (): BoardColumn[] => [
  { status: "new", tickets: [A, B] },
  { status: "in_progress", tickets: [C, D] },
  { status: "waiting_customer", tickets: [] },
  { status: "resolved", tickets: [] },
];

const ids = (column: BoardColumn | undefined) =>
  column?.tickets.map((t) => t.id);

describe("applyMove", () => {
  it("AT-20 mover una tarjeta la pasa a la columna destino con los recuentos nuevos y en el orden del tablero", () => {
    const moved = applyMove(board(), A.id, "in_progress");

    expect(ids(moved.find((c) => c.status === "new"))).toEqual([B.id]);
    // Fecha de recepción descendente: C (16), A (15), D (10).
    expect(ids(moved.find((c) => c.status === "in_progress"))).toEqual([
      C.id,
      A.id,
      D.id,
    ]);
    expect(
      moved
        .find((c) => c.status === "in_progress")
        ?.tickets.find((t) => t.id === A.id)?.status,
    ).toBe("in_progress");
    expect(moved.map((c) => c.status)).toEqual([
      "new",
      "in_progress",
      "waiting_customer",
      "resolved",
    ]);
  });

  it("AT-20 con la misma fecha de recepción desempata por id descendente y no muta el original", () => {
    const original = board();
    const twin = { ...A, id: `9${A.id.slice(1)}`, receivedAt: C.receivedAt };
    const withTwin: BoardColumn[] = [
      { status: "new", tickets: [twin] },
      ...original.slice(1),
    ];
    const snapshot = JSON.stringify(withTwin);

    const moved = applyMove(withTwin, twin.id, "in_progress");

    expect(ids(moved.find((c) => c.status === "in_progress"))).toEqual([
      twin.id,
      C.id,
      D.id,
    ]);
    expect(JSON.stringify(withTwin)).toBe(snapshot);
  });

  it("AT-20 un Resuelto se puede reabrir hacia cualquier otro estado", () => {
    const resolved = card(5, "2026-01-12T12:00:00Z", "resolved");
    const columns: BoardColumn[] = [
      ...board().slice(0, 3),
      { status: "resolved", tickets: [resolved] },
    ];

    for (const target of ["new", "in_progress", "waiting_customer"] as const) {
      const moved = applyMove(columns, resolved.id, target);
      expect(ids(moved.find((c) => c.status === target))).toContain(
        resolved.id,
      );
      expect(ids(moved.find((c) => c.status === "resolved"))).toEqual([]);
    }
  });

  it("AT-20 mover a la misma columna o un ticket desconocido no cambia el tablero", () => {
    const columns = board();

    expect(applyMove(columns, A.id, "new")).toBe(columns);
    expect(applyMove(columns, "no-existe", "resolved")).toBe(columns);
  });
});

describe("runMove", () => {
  it("AT-20 mover a la misma columna no llama a la acción", async () => {
    const move = vi.fn();

    const result = await runMove(move, board(), A.id, "new");

    expect(result).toEqual({ ok: true, skipped: true });
    expect(move).not.toHaveBeenCalled();
  });

  it("AT-20 un movimiento aceptado llama a la acción con el ticket y el estado", async () => {
    const move = vi.fn().mockResolvedValue({ ok: true, data: true });

    const result = await runMove(move, board(), A.id, "resolved");

    expect(result).toEqual({ ok: true, skipped: false });
    expect(move).toHaveBeenCalledWith({ ticketId: A.id, status: "resolved" });
  });

  it("AT-20 si la acción rechaza, devuelve su mensaje genérico sin ids ni contenido", async () => {
    const move = vi.fn().mockResolvedValue({
      ok: false,
      error: "ticket_not_found",
      message: "El ticket no existe o no tienes acceso.",
    });

    const result = await runMove(move, board(), A.id, "resolved");

    expect(result).toEqual({
      ok: false,
      message: "El ticket no existe o no tienes acceso.",
    });
    expect(JSON.stringify(result)).not.toContain(A.id);
    expect(JSON.stringify(result)).not.toContain("Asunto");
  });

  it("AT-20 si la llamada lanza, devuelve el mensaje genérico y no propaga el error", async () => {
    const move = vi
      .fn()
      .mockRejectedValue(new Error(`fallo con ${A.id} y Asunto 1`));

    const result = await runMove(move, board(), A.id, "resolved");

    expect(result).toEqual({ ok: false, message: GENERIC_ERROR_MESSAGE });
  });
});

describe("resolveDrop", () => {
  const id = A.id;

  it("TP-25 soltar una tarjeta en otra columna pide ese movimiento", () => {
    expect(
      resolveDrop({
        ticketId: id,
        from: "new",
        to: "resolved",
        pending: false,
      }),
    ).toEqual({ ticketId: id, status: "resolved" });
    expect(
      resolveDrop({
        ticketId: id,
        from: "resolved",
        to: "new",
        pending: false,
      }),
    ).toEqual({ ticketId: id, status: "new" });
  });

  it("TP-25 soltar en su propia columna, fuera de una columna o en un destino desconocido no mueve nada", () => {
    expect(
      resolveDrop({ ticketId: id, from: "new", to: "new", pending: false }),
    ).toBeNull();
    expect(
      resolveDrop({ ticketId: id, from: "new", to: null, pending: false }),
    ).toBeNull();
    expect(
      resolveDrop({
        ticketId: id,
        from: "new",
        to: "archivado",
        pending: false,
      }),
    ).toBeNull();
  });

  it("TP-25 con un movimiento en curso o una tarjeta sin estado no se mueve nada", () => {
    expect(
      resolveDrop({ ticketId: id, from: "new", to: "resolved", pending: true }),
    ).toBeNull();
    expect(
      resolveDrop({ ticketId: id, from: null, to: "resolved", pending: false }),
    ).toBeNull();
  });
});
