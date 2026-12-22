import { afterEach, describe, expect, it } from "vitest";

import { GENERIC_ERROR_MESSAGE, domainErrorMessage } from "@/domain/errors";
import { TICKET_ID, installDoubles, resetDoubles } from "./action-helpers";

// markTicketSeen (T3-10, RF-36): quita la marca «Reasignado» con la función `mark_ticket_seen`.
afterEach(resetDoubles);

async function load() {
  return import("@/server/actions/move-ticket");
}

describe("markTicketSeen", () => {
  it("TP-10 markTicketSeen sin sesión devuelve forbidden sin validar, sin crear el cliente y sin llamar a la base de datos", async () => {
    const d = installDoubles({ who: "none" });
    const { markTicketSeen } = await load();

    for (const input of [{ ticketId: TICKET_ID }, { ticketId: "no-es-uuid" }]) {
      const result = await markTicketSeen(input as never);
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

  it("TP-10 markTicketSeen con un id inválido, sin id o con campos de más devuelve invalid_input sin llamar a la base de datos", async () => {
    const d = installDoubles({ who: "owner" });
    const { markTicketSeen } = await load();

    for (const input of [
      { ticketId: "123" },
      {},
      { ticketId: TICKET_ID, extra: 1 },
      null,
      undefined,
    ]) {
      const result = await markTicketSeen(input as never);
      expect(result).toEqual({
        ok: false,
        error: "invalid_input",
        message: domainErrorMessage("invalid_input"),
      });
    }

    expect(d.createUserClient).not.toHaveBeenCalled();
    expect(d.rpc).not.toHaveBeenCalled();
  });

  it("AT-33 markTicketSeen llama a mark_ticket_seen con el cliente de usuario, devuelve el booleano y revalida", async () => {
    for (const value of [true, false]) {
      const d = installDoubles({
        who: "owner",
        rpcResult: { data: value, error: null },
      });
      const { markTicketSeen } = await load();

      const result = await markTicketSeen({ ticketId: TICKET_ID });

      expect(d.rpc).toHaveBeenCalledWith("mark_ticket_seen", {
        p_ticket_id: TICKET_ID,
      });
      expect(result).toEqual({ ok: true, data: value });
      expect(d.revalidatePath).toHaveBeenCalledWith("/", "layout");
      resetDoubles();
    }
  });

  it("AT-33 markTicketSeen traduce el error de la base de datos y no revalida", async () => {
    const d = installDoubles({
      who: "owner",
      rpcResult: {
        data: null,
        error: { message: "ticket_not_found", code: "P0001" },
      },
    });
    const { markTicketSeen } = await load();

    const notFound = await markTicketSeen({ ticketId: TICKET_ID });
    expect(notFound).toEqual({
      ok: false,
      error: "ticket_not_found",
      message: domainErrorMessage("ticket_not_found"),
    });

    d.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "relation tickets does not exist" },
    });
    const internal = await markTicketSeen({ ticketId: TICKET_ID });
    expect(internal).toEqual({
      ok: false,
      error: "internal_error",
      message: GENERIC_ERROR_MESSAGE,
    });
    expect(d.revalidatePath).not.toHaveBeenCalled();
    expect(JSON.stringify(d.consoleError.mock.calls)).toContain(
      "[actions] markTicketSeen falló: internal_error",
    );
  });
});
