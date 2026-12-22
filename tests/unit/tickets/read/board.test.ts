import { describe, expect, it } from "vitest";
import { BOARD_COLUMNS } from "../../../../src/domain/board";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import { getBoard } from "../../../../src/server/tickets/read/board";
import { fakeClient } from "./fake-client";

function row(id: string, status: string) {
  return {
    id,
    subject: `Asunto ${id}`,
    from_name: "Cliente",
    received_at: "2026-02-02T08:58:00+00:00",
    category_code: "reservas",
    status,
    reassigned_unseen: false,
  };
}

describe("getBoard", () => {
  it("AT-19 devuelve las cuatro columnas en el orden de BOARD_COLUMNS aunque falten estados", async () => {
    const { client } = fakeClient({
      tickets: { data: [row("a", "resolved"), row("b", "new")], error: null },
    });

    const board = await getBoard(client);

    expect(board.map((column) => column.status)).toEqual([...BOARD_COLUMNS]);
    expect(board.map((column) => column.tickets.map((t) => t.id))).toEqual([
      ["b"],
      [],
      [],
      ["a"],
    ]);
  });

  it("AT-19 conserva dentro de cada columna el orden recibido de la consulta", async () => {
    const { client } = fakeClient({
      tickets: {
        data: [row("x", "new"), row("y", "new"), row("z", "new")],
        error: null,
      },
    });

    const board = await getBoard(client);

    expect(board[0]?.tickets.map((ticket) => ticket.id)).toEqual([
      "x",
      "y",
      "z",
    ]);
  });

  it("AT-19 pide a la base el orden por fecha descendente y el desempate por id", async () => {
    const { client, calls } = fakeClient({
      tickets: { data: [], error: null },
    });

    await getBoard(client);

    const orders = calls.filter((call) => call.method === "order");
    expect(orders.map((call) => call.args)).toEqual([
      ["received_at", { ascending: false }],
      ["id", { ascending: false }],
    ]);
  });

  it("AT-24 un error de la base lanza un error de lectura genérico", async () => {
    const { client } = fakeClient({
      tickets: { data: null, error: { message: "ASUNTO-SECRETO" } },
    });

    const error = await getBoard(client).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ReadError);
    expect((error as ReadError).code).toBe("read_failed");
    expect((error as ReadError).message).not.toContain("ASUNTO-SECRETO");
  });

  it("AT-31 el tablero no recibe el usuario: un solo parámetro y ningún filtro por responsable", async () => {
    const { client, calls } = fakeClient();

    await getBoard(client);

    expect(getBoard.length).toBe(1);
    expect(
      calls.some((call) => JSON.stringify(call.args).includes("assignee_id")),
    ).toBe(false);
  });
});
