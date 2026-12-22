import { expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket } from "./helpers";
import { as } from "./user-helpers";

it("AT-17 corregir a la misma categoría no cambia nada ni crea evento, con o sin opción", async () => {
  const admin = await as("admin");
  for (const kind of ["llm", "resolved"] as const) {
    for (const action of [null, "reopen_new"]) {
      const { ticket } = await createTicket(kind);
      const before = await readTicket(ticket.id);
      const events = (await readEvents(ticket.id)).length;

      const result = await admin.rpc("correct_ticket_category", {
        p_ticket_id: ticket.id,
        p_category: "reservas",
        p_resolved_action: action,
      });

      expect(result.error, `${kind} ${action}`).toBeNull();
      expect(result.data, `${kind} ${action}`).toBe(false);
      expect(await readTicket(ticket.id)).toEqual(before);
      expect(await readEvents(ticket.id)).toHaveLength(events);
    }
  }
});
