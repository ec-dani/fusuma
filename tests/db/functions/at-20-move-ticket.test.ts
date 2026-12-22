import { describe, expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket } from "./helpers";
import { moveTicket, userIds } from "./user-helpers";

describe("move_ticket", () => {
  it("AT-20 el responsable mueve su ticket y queda un evento status_changed con su usuario", async () => {
    const { ticket } = await createTicket("llm"); // reservas, Lucía, «Nuevo»
    const ids = await userIds();

    const result = await moveTicket("lucia", ticket.id, "in_progress");

    expect(result.error).toBeNull();
    expect(result.data).toBe(true);
    expect((await readTicket(ticket.id)).status).toBe("in_progress");
    const events = await readEvents(ticket.id, "status_changed");
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      actor_id: ids.lucia,
      from_status: "new",
      to_status: "in_progress",
    });
  });

  it("AT-20 mover al mismo estado no cambia nada ni crea evento", async () => {
    const { ticket } = await createTicket("llm");

    const result = await moveTicket("lucia", ticket.id, "new");

    expect(result.error).toBeNull();
    expect(result.data).toBe(false);
    expect((await readTicket(ticket.id)).status).toBe("new");
    expect(await readEvents(ticket.id, "status_changed")).toHaveLength(0);
  });

  it("AT-20 se permite cualquier par de estados, también reabrir un Resuelto", async () => {
    const { ticket } = await createTicket("resolved");
    const before = (await readEvents(ticket.id, "status_changed")).length;

    const reopened = await moveTicket("lucia", ticket.id, "in_progress");
    expect(reopened.data).toBe(true);
    expect((await readTicket(ticket.id)).status).toBe("in_progress");

    for (const status of ["waiting_customer", "resolved", "new"]) {
      const result = await moveTicket("lucia", ticket.id, status);
      expect(result.error, status).toBeNull();
      expect(result.data, status).toBe(true);
      expect((await readTicket(ticket.id)).status).toBe(status);
    }
    expect(await readEvents(ticket.id, "status_changed")).toHaveLength(
      before + 4,
    );
  });
});
