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

  it("AT-18 el responsable que mueve su ticket reasignado quita la marca Reasignado", async () => {
    const { ticket } = await createTicket("reassigned"); // de Marc, con la marca
    expect((await readTicket(ticket.id)).reassigned_unseen).toBe(true);

    const result = await moveTicket("marc", ticket.id, "in_progress");

    expect(result.data).toBe(true);
    expect((await readTicket(ticket.id)).reassigned_unseen).toBe(false);
  });

  it("AT-18 mover un ticket reasignado a su estado actual no quita la marca Reasignado", async () => {
    const { ticket } = await createTicket("reassigned"); // de Marc, en «Nuevo»

    const result = await moveTicket("marc", ticket.id, "new");

    expect(result.data).toBe(false);
    expect((await readTicket(ticket.id)).reassigned_unseen).toBe(true);
    expect(await readEvents(ticket.id, "status_changed")).toHaveLength(0);
  });

  it("AT-20 dos movimientos simultáneos al mismo estado generan un solo evento", async () => {
    const { ticket } = await createTicket("llm");

    const results = await Promise.all([
      moveTicket("lucia", ticket.id, "in_progress"),
      moveTicket("lucia", ticket.id, "in_progress"),
    ]);

    expect(results.map((r) => r.error)).toEqual([null, null]);
    expect(results.map((r) => r.data).sort()).toEqual([false, true]);
    expect(await readEvents(ticket.id, "status_changed")).toHaveLength(1);
  });
});
