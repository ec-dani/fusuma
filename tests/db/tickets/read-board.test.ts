import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { BOARD_COLUMNS } from "../../../src/domain/board";
import { getBoard } from "../../../src/server/tickets/read/board";
import { anonClient, clientFor, secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";

const LUCIA = "lucia.ferrer@nomadia.example";
const MARC = "marc.oliver@nomadia.example";

// Fechas lejanas y fijas: el orden entre los tickets de la prueba no depende del reloj.
const AT = (n: number) => `2031-03-0${n}T10:00:00+00:00`;

async function mine(
  kind: Parameters<typeof createTicket>[0],
  overrides: Record<string, unknown>,
) {
  const created = await createTicket(kind, overrides);
  return created.ticket.id;
}

describe("getBoard con sesión de responsable", () => {
  it("AT-19 Lucía ve cuatro columnas con solo sus tickets, por fecha descendente, sin sin-clasificar", async () => {
    const tag = randomUUID();
    const subject = (name: string) => `${name} ${tag}`;
    const newOld = await mine("llm", {
      subject: subject("nuevo-antiguo"),
      received_at: AT(1),
    });
    const newRecent = await mine("llm", {
      subject: subject("nuevo-reciente"),
      received_at: AT(3),
    });
    const progress = await mine("llm", {
      subject: subject("curso"),
      status: "in_progress",
      received_at: AT(2),
    });
    const waiting = await mine("llm", {
      subject: subject("espera"),
      status: "waiting_customer",
      received_at: AT(2),
    });
    const resolved = await mine("resolved", {
      subject: subject("resuelto"),
      received_at: AT(2),
    });
    const pending = await mine("pending", {
      subject: subject("pendiente"),
      received_at: AT(4),
    });
    const marcs = await mine("llm", {
      subject: subject("de-marc"),
      category_code: "facturacion",
      received_at: AT(4),
    });

    const board = await getBoard(await clientFor(LUCIA));

    expect(board.map((column) => column.status)).toEqual([...BOARD_COLUMNS]);
    const idsOf = (status: string) =>
      board
        .find((column) => column.status === status)
        ?.tickets.map((t) => t.id) ?? [];
    const own = new Set([newOld, newRecent, progress, waiting, resolved]);
    const onlyMine = (status: string) =>
      idsOf(status).filter((id) => own.has(id));
    expect(onlyMine("new")).toEqual([newRecent, newOld]);
    expect(onlyMine("in_progress")).toEqual([progress]);
    expect(onlyMine("waiting_customer")).toEqual([waiting]);
    expect(onlyMine("resolved")).toEqual([resolved]);

    const everything = board.flatMap((column) =>
      column.tickets.map((t) => t.id),
    );
    expect(everything).not.toContain(pending);
    expect(everything).not.toContain(marcs);

    // Todo ticket devuelto, también los que no creó la prueba, es de Lucía.
    const rows = await secretClient()
      .from("tickets")
      .select("id, assignee_id")
      .in("id", everything);
    const profile = await secretClient()
      .from("profiles")
      .select("id")
      .eq("full_name", "Lucía Ferrer")
      .single();
    expect(rows.error).toBeNull();
    expect(new Set(rows.data?.map((row) => row.assignee_id))).toEqual(
      new Set([profile.data?.id]),
    );
  });

  it("AT-19 cada columna sale ordenada por received_at descendente", async () => {
    const board = await getBoard(await clientFor(MARC));

    for (const column of board) {
      const dates = column.tickets.map((ticket) =>
        Date.parse(ticket.receivedAt),
      );
      expect(dates).toEqual([...dates].sort((a, b) => b - a));
    }
  });

  it("AT-19 la tarjeta lleva los campos de C-08 y nada del cuerpo ni del email", async () => {
    const tag = randomUUID();
    const id = await mine("llm", {
      subject: `tarjeta ${tag}`,
      received_at: AT(5),
    });

    const board = await getBoard(await clientFor(LUCIA));
    const card = board
      .flatMap((column) => column.tickets)
      .find((ticket) => ticket.id === id);

    expect(card).toEqual({
      id,
      subject: `tarjeta ${tag}`,
      fromName: "Cliente de prueba",
      receivedAt: expect.any(String),
      categoryCode: "reservas",
      status: "new",
      reassignedUnseen: false,
    });
  });
});

describe("getBoard con el cliente anon", () => {
  it("AT-31 anon no obtiene ningún ticket", async () => {
    const outcome = await getBoard(anonClient()).then(
      (board) => board.flatMap((column) => column.tickets),
      () => [],
    );

    expect(outcome).toEqual([]);
  });
});
