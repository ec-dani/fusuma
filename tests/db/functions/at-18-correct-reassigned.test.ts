import { describe, expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";
import { categoryOwner, readEvents, readTicket } from "./helpers";
import { as, moveTicket, userIds } from "./user-helpers";

async function corrected() {
  const { ticket } = await createTicket("llm");
  const admin = await as("admin");
  const result = await admin.rpc("correct_ticket_category", {
    p_ticket_id: ticket.id,
    p_category: "facturacion",
    p_resolved_action: null,
  });
  expect(result.error).toBeNull();
  expect((await readTicket(ticket.id)).reassigned_unseen).toBe(true);
  return ticket.id;
}

describe("marca Reasignado tras corregir", () => {
  it("AT-18 Marc quita la marca de un ticket reasignado al marcarlo visto o al moverlo y el administrador no la quita", async () => {
    const seen = await corrected();
    const marc = await as("marc");
    const mark = await marc.rpc("mark_ticket_seen", { p_ticket_id: seen });
    expect(mark.data).toBe(true);
    expect((await readTicket(seen)).reassigned_unseen).toBe(false);

    const moved = await corrected();
    expect((await moveTicket("marc", moved, "in_progress")).data).toBe(true);
    expect((await readTicket(moved)).reassigned_unseen).toBe(false);

    const byAdmin = await corrected();
    expect((await moveTicket("admin", byAdmin, "in_progress")).data).toBe(true);
    expect((await readTicket(byAdmin)).reassigned_unseen).toBe(true);
  });
});

describe("categorías con el mismo responsable", () => {
  it("AT-18 dos categorías con el mismo responsable no marcan Reasignado pero sí registran la corrección", async () => {
    const ids = await userIds();
    const original = await categoryOwner("facturacion");
    try {
      // Lucía pasa a ser también la responsable de facturación; se restaura al terminar.
      query(
        `update public.categories set owner_id = '${ids.lucia}' where code = 'facturacion' returning code`,
      );
      const { ticket } = await createTicket("llm"); // reservas, de Lucía

      const admin = await as("admin");
      const result = await admin.rpc("correct_ticket_category", {
        p_ticket_id: ticket.id,
        p_category: "facturacion",
        p_resolved_action: null,
      });

      expect(result.data).toBe(true);
      expect(await readTicket(ticket.id)).toMatchObject({
        category_code: "facturacion",
        assignee_id: ids.lucia,
        reassigned_unseen: false,
        reviewed_by: ids.admin,
      });
      const events = await readEvents(ticket.id, "category_corrected");
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        from_assignee_id: ids.lucia,
        to_assignee_id: ids.lucia,
      });
    } finally {
      query(
        `update public.categories set owner_id = '${original}' where code = 'facturacion' returning code`,
      );
    }
  });
});
