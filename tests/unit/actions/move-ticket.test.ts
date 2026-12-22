import { afterEach, describe, expect, it } from "vitest";

import { GENERIC_ERROR_MESSAGE, domainErrorMessage } from "@/domain/errors";
import { TICKET_ID, installDoubles, resetDoubles } from "./action-helpers";

// moveTicket (T3-10, ARCHITECTURE §5.3 y §5.5): la acción llama a `move_ticket` con el cliente de
// usuario y traduce el error al catálogo.
afterEach(resetDoubles);

async function load() {
  return import("@/server/actions/move-ticket");
}

describe("moveTicket", () => {
  it("AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida", async () => {
    const d = installDoubles({ who: "owner" });
    const { moveTicket } = await load();

    const result = await moveTicket({
      ticketId: TICKET_ID,
      status: "in_progress",
    });

    expect(d.rpc).toHaveBeenCalledWith("move_ticket", {
      p_ticket_id: TICKET_ID,
      p_status: "in_progress",
    });
    expect(result).toEqual({ ok: true, data: true });
    expect(d.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("AT-33 moveTicket devuelve false sin error cuando la función no hace nada y revalida", async () => {
    const d = installDoubles({
      who: "owner",
      rpcResult: { data: false, error: null },
    });
    const { moveTicket } = await load();

    const result = await moveTicket({ ticketId: TICKET_ID, status: "new" });

    expect(result).toEqual({ ok: true, data: false });
    expect(d.revalidatePath).toHaveBeenCalledTimes(1);
  });

  it("AT-33 moveTicket traduce un error de la base de datos al catálogo, sin el mensaje crudo y sin revalidar", async () => {
    for (const code of [
      "ticket_not_found",
      "ticket_not_classified",
      "forbidden",
      "invalid_input",
    ] as const) {
      const d = installDoubles({
        who: "owner",
        rpcResult: { data: null, error: { message: code, code: "P0001" } },
      });
      const { moveTicket } = await load();

      const result = await moveTicket({
        ticketId: TICKET_ID,
        status: "resolved",
      });

      expect(result).toEqual({
        ok: false,
        error: code,
        message: domainErrorMessage(code),
      });
      expect(d.revalidatePath).not.toHaveBeenCalled();
      resetDoubles();
    }
  });

  it("AT-33 un código fuera del catálogo da internal_error con el mensaje genérico y el detalle va a console.error con el formato [actions] moveTicket falló sin el id del ticket", async () => {
    const raw = 'duplicate key value violates unique constraint "tickets_pkey"';
    const d = installDoubles({
      who: "owner",
      rpcResult: { data: null, error: { message: raw, code: "23505" } },
    });
    const { moveTicket } = await load();

    const result = await moveTicket({
      ticketId: TICKET_ID,
      status: "resolved",
    });

    expect(result).toEqual({
      ok: false,
      error: "internal_error",
      message: GENERIC_ERROR_MESSAGE,
    });
    expect(d.revalidatePath).not.toHaveBeenCalled();
    expect(d.consoleError).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(d.consoleError.mock.calls);
    expect(logged).toContain("[actions] moveTicket falló: internal_error");
    expect(logged).not.toContain(TICKET_ID);
    expect(logged).not.toContain("tickets_pkey");
  });

  it("AT-33 una excepción de la llamada da internal_error y no revalida", async () => {
    const d = installDoubles({ who: "owner" });
    d.rpc.mockRejectedValueOnce(new Error("conexión rechazada"));
    const { moveTicket } = await load();

    const result = await moveTicket({
      ticketId: TICKET_ID,
      status: "resolved",
    });

    expect(result).toMatchObject({ ok: false, error: "internal_error" });
    expect(d.revalidatePath).not.toHaveBeenCalled();
  });

  it("TP-10 moveTicket sin sesión devuelve forbidden sin validar, sin crear el cliente y sin llamar a la base de datos", async () => {
    const d = installDoubles({ who: "none" });
    const { moveTicket } = await load();

    // Entrada inválida a propósito: sin sesión no se llega a validar.
    for (const input of [
      { ticketId: TICKET_ID, status: "in_progress" },
      { ticketId: "no-es-uuid", status: "otro" },
    ]) {
      const result = await moveTicket(input as never);
      expect(result).toEqual({
        ok: false,
        error: "forbidden",
        message: domainErrorMessage("forbidden"),
      });
    }

    expect(d.createUserClient).not.toHaveBeenCalled();
    expect(d.rpc).not.toHaveBeenCalled();
    expect(d.revalidatePath).not.toHaveBeenCalled();
  });

  it("TP-10 moveTicket con un id que no es UUID, un estado desconocido, un campo de menos o de más devuelve invalid_input sin llamar a la base de datos", async () => {
    const d = installDoubles({ who: "owner" });
    const { moveTicket } = await load();
    const invalid: unknown[] = [
      { ticketId: "123", status: "new" },
      { ticketId: TICKET_ID, status: "done" },
      { ticketId: TICKET_ID },
      { status: "new" },
      { ticketId: TICKET_ID, status: "new", extra: true },
      null,
      undefined,
      "texto",
    ];

    for (const input of invalid) {
      const result = await moveTicket(input as never);
      expect(result).toEqual({
        ok: false,
        error: "invalid_input",
        message: domainErrorMessage("invalid_input"),
      });
    }

    expect(d.createUserClient).not.toHaveBeenCalled();
    expect(d.rpc).not.toHaveBeenCalled();
    expect(d.revalidatePath).not.toHaveBeenCalled();
  });
});
