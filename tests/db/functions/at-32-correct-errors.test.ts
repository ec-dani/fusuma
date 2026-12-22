import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { secretClient } from "../harness/clients";
import { readEvents, readTicket } from "./helpers";
import { as, type Who } from "./user-helpers";

async function correct(
  who: Who,
  ticketId: string | null,
  category: string | null,
  action: string | null = null,
) {
  return (await as(who)).rpc("correct_ticket_category", {
    p_ticket_id: ticketId,
    p_category: category,
    p_resolved_action: action,
  });
}

describe("correct_ticket_category: errores", () => {
  it("AT-32 correct_ticket_category: un responsable recibe forbidden, un ticket sin clasificar ticket_not_classified, un id inexistente ticket_not_found y una categoría inexistente o nula invalid_input", async () => {
    const own = (await createTicket("llm")).ticket; // de Lucía
    const foreign = (await createTicket("reassigned")).ticket; // de Marc
    const pending = (await createTicket("pending")).ticket;

    for (const [label, result] of [
      ["propio, datos válidos", await correct("lucia", own.id, "facturacion")],
      ["ajeno", await correct("lucia", foreign.id, "reservas")],
      ["datos inválidos", await correct("lucia", own.id, "no_existe")],
      ["id inexistente", await correct("lucia", randomUUID(), "reservas")],
    ] as const) {
      expect(result.error, label).toMatchObject({
        code: "P0001",
        message: "forbidden",
      });
    }

    const unclassified = await correct("admin", pending.id, "facturacion");
    expect(unclassified.error).toMatchObject({
      code: "P0001",
      message: "ticket_not_classified",
    });
    const missing = await correct("admin", randomUUID(), "facturacion");
    expect(missing.error).toMatchObject({
      code: "P0001",
      message: "ticket_not_found",
    });
    for (const [label, result] of [
      ["categoría inexistente", await correct("admin", own.id, "no_existe")],
      ["categoría nula", await correct("admin", own.id, null)],
      ["id nulo", await correct("admin", null, "facturacion")],
    ] as const) {
      expect(result.error, label).toMatchObject({
        code: "P0001",
        message: "invalid_input",
      });
    }

    const noUser = await secretClient().rpc("correct_ticket_category", {
      p_ticket_id: own.id,
      p_category: "facturacion",
      p_resolved_action: null,
    });
    expect(noUser.error).toMatchObject({ code: "P0001", message: "forbidden" });

    expect(await readTicket(own.id)).toMatchObject({
      category_code: "reservas",
      reviewed_by: null,
    });
    expect(await readEvents(own.id, "category_corrected")).toHaveLength(0);
    expect(await readTicket(pending.id)).toMatchObject({
      classification_status: "pending",
    });
  });
});
