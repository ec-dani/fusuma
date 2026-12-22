import { afterEach, describe, expect, it } from "vitest";

import { domainErrorMessage } from "@/domain/errors";
import { TICKET_ID, installDoubles, resetDoubles } from "./action-helpers";

// correctTicketCategory (T3-11, RF-24, RF-33, RF-34): la acción del administrador llama a
// `correct_ticket_category` con el cliente de usuario, nunca con la clave secreta.
afterEach(resetDoubles);

async function load() {
  return import("@/server/actions/correct-category");
}

describe("correctTicketCategory", () => {
  it("TP-10 correctTicketCategory llama a correct_ticket_category con el cliente de usuario, p_resolved_action nulo si no se envía y revalida", async () => {
    const d = installDoubles({ who: "admin" });
    const { correctTicketCategory } = await load();

    const result = await correctTicketCategory({
      ticketId: TICKET_ID,
      category: "facturacion",
    });

    expect(d.rpc).toHaveBeenCalledWith("correct_ticket_category", {
      p_ticket_id: TICKET_ID,
      p_category: "facturacion",
      p_resolved_action: null,
    });
    expect(result).toEqual({ ok: true, data: true });
    expect(d.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("TP-10 correctTicketCategory pasa la opción de Resuelto", async () => {
    for (const action of [
      "keep_resolved",
      "reopen_in_progress",
      "reopen_new",
    ] as const) {
      const d = installDoubles({ who: "admin" });
      const { correctTicketCategory } = await load();

      await correctTicketCategory({
        ticketId: TICKET_ID,
        category: "reservas",
        resolvedAction: action,
      });

      expect(d.rpc).toHaveBeenCalledWith("correct_ticket_category", {
        p_ticket_id: TICKET_ID,
        p_category: "reservas",
        p_resolved_action: action,
      });
      resetDoubles();
    }
  });

  it("TP-10 correctTicketCategory sin sesión o con un responsable devuelve forbidden sin validar y sin llamar a la base de datos", async () => {
    for (const who of ["none", "owner"] as const) {
      const d = installDoubles({ who });
      const { correctTicketCategory } = await load();

      // Entrada inválida a propósito: sin permiso no se llega a validar.
      for (const input of [
        { ticketId: TICKET_ID, category: "facturacion" },
        { ticketId: "no-es-uuid", category: "otra" },
      ]) {
        const result = await correctTicketCategory(input as never);
        expect(result).toEqual({
          ok: false,
          error: "forbidden",
          message: domainErrorMessage("forbidden"),
        });
      }

      expect(d.createUserClient).not.toHaveBeenCalled();
      expect(d.rpc).not.toHaveBeenCalled();
      expect(d.revalidatePath).not.toHaveBeenCalled();
      resetDoubles();
    }
  });

  it("TP-10 correctTicketCategory con una categoría desconocida, una opción fuera de las tres o campos de más devuelve invalid_input sin llamar a la base de datos", async () => {
    const d = installDoubles({ who: "admin" });
    const { correctTicketCategory } = await load();
    const invalid: unknown[] = [
      { ticketId: TICKET_ID, category: "no_existe" },
      { ticketId: TICKET_ID, category: "" },
      { ticketId: TICKET_ID },
      { category: "facturacion" },
      { ticketId: "123", category: "facturacion" },
      { ticketId: TICKET_ID, category: "facturacion", resolvedAction: "otra" },
      { ticketId: TICKET_ID, category: "facturacion", resolvedAction: null },
      { ticketId: TICKET_ID, category: "facturacion", extra: true },
      null,
      undefined,
    ];

    for (const input of invalid) {
      const result = await correctTicketCategory(input as never);
      expect(result).toEqual({
        ok: false,
        error: "invalid_input",
        message: domainErrorMessage("invalid_input"),
      });
    }

    expect(d.createUserClient).not.toHaveBeenCalled();
    expect(d.rpc).not.toHaveBeenCalled();
  });

  it("TP-10 correctTicketCategory traduce resolved_action_required y resolved_action_not_allowed al catálogo", async () => {
    for (const code of [
      "resolved_action_required",
      "resolved_action_not_allowed",
      "ticket_not_classified",
      "forbidden",
    ] as const) {
      const d = installDoubles({
        who: "admin",
        rpcResult: { data: null, error: { message: code, code: "P0001" } },
      });
      const { correctTicketCategory } = await load();

      const result = await correctTicketCategory({
        ticketId: TICKET_ID,
        category: "facturacion",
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
});
