import { expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket } from "./helpers";
import { moveTicket, userIds } from "./user-helpers";

it("AT-29 el administrador mueve un ticket de Irene y es el actor del evento", async () => {
  const { ticket } = await createTicket("llm", {
    category_code: "incidencias",
  });
  const ids = await userIds();
  expect((await readTicket(ticket.id)).assignee_id).toBe(ids.irene);

  const result = await moveTicket("admin", ticket.id, "waiting_customer");

  expect(result.error).toBeNull();
  expect(result.data).toBe(true);
  expect((await readTicket(ticket.id)).status).toBe("waiting_customer");
  const events = await readEvents(ticket.id, "status_changed");
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    actor_id: ids.admin,
    from_status: "new",
    to_status: "waiting_customer",
  });
});

it("AT-18 cuando mueve el administrador la marca Reasignado se mantiene", async () => {
  const { ticket } = await createTicket("reassigned");

  const result = await moveTicket("admin", ticket.id, "in_progress");

  expect(result.data).toBe(true);
  expect((await readTicket(ticket.id)).reassigned_unseen).toBe(true);
});
