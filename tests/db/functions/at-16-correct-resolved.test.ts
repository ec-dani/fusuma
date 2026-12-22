import { describe, expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket } from "./helpers";
import { as, userIds } from "./user-helpers";

async function correct(ticketId: string, category: string, action?: string) {
  return (await as("admin")).rpc("correct_ticket_category", {
    p_ticket_id: ticketId,
    p_category: category,
    p_resolved_action: action ?? null,
  });
}

describe("corregir un ticket Resuelto", () => {
  it("AT-16 un Resuelto sin opción falla con resolved_action_required", async () => {
    const { ticket } = await createTicket("resolved");

    const result = await correct(ticket.id, "facturacion");

    expect(result.error).toMatchObject({
      code: "P0001",
      message: "resolved_action_required",
    });
    const after = await readTicket(ticket.id);
    expect(after).toMatchObject({
      category_code: "reservas",
      status: "resolved",
    });
    expect(await readEvents(ticket.id, "category_corrected")).toHaveLength(0);
  });

  it("AT-16 keep_resolved, reopen_in_progress y reopen_new dejan el estado esperado y guardan la opción y los estados en el evento", async () => {
    const ids = await userIds();
    const cases = [
      { action: "keep_resolved", status: "resolved", reopens: false },
      { action: "reopen_in_progress", status: "in_progress", reopens: true },
      { action: "reopen_new", status: "new", reopens: true },
    ];
    for (const { action, status, reopens } of cases) {
      const { ticket } = await createTicket("resolved");

      const result = await correct(ticket.id, "facturacion", action);

      expect(result.error, action).toBeNull();
      expect(result.data, action).toBe(true);
      const after = await readTicket(ticket.id);
      expect(after, action).toMatchObject({
        status,
        category_code: "facturacion",
        assignee_id: ids.marc,
      });
      const [event] = await readEvents(ticket.id, "category_corrected");
      expect(event, action).toMatchObject({
        details: { resolved_action: action },
        from_status: reopens ? "resolved" : null,
        to_status: reopens ? status : null,
      });
    }
  });

  it("AT-16 una opción sobre un ticket no resuelto falla con resolved_action_not_allowed", async () => {
    const { ticket } = await createTicket("llm");

    const result = await correct(ticket.id, "facturacion", "keep_resolved");

    expect(result.error).toMatchObject({
      code: "P0001",
      message: "resolved_action_not_allowed",
    });
    expect(await readTicket(ticket.id)).toMatchObject({
      category_code: "reservas",
    });
    expect(await readEvents(ticket.id, "category_corrected")).toHaveLength(0);
  });
});
