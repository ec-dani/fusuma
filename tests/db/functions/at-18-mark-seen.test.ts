import { describe, expect, it } from "vitest";
import { secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket } from "./helpers";
import { as } from "./user-helpers";

async function markSeen(who: "admin" | "lucia" | "marc", ticketId: string) {
  return (await as(who)).rpc("mark_ticket_seen", { p_ticket_id: ticketId });
}

describe("mark_ticket_seen", () => {
  it("AT-18 el responsable marca el ticket como visto, la marca desaparece y no hay evento", async () => {
    const { ticket } = await createTicket("reassigned"); // de Marc, con la marca
    const before = (await readEvents(ticket.id)).length;

    const result = await markSeen("marc", ticket.id);

    expect(result.error).toBeNull();
    expect(result.data).toBe(true);
    expect((await readTicket(ticket.id)).reassigned_unseen).toBe(false);
    expect(await readEvents(ticket.id)).toHaveLength(before);
  });

  it("AT-18 una segunda llamada devuelve false", async () => {
    const { ticket } = await createTicket("reassigned");
    expect((await markSeen("marc", ticket.id)).data).toBe(true);

    const again = await markSeen("marc", ticket.id);

    expect(again.error).toBeNull();
    expect(again.data).toBe(false);
  });

  it("AT-18 el administrador no quita la marca ni recibe error", async () => {
    const { ticket } = await createTicket("reassigned");

    const result = await markSeen("admin", ticket.id);

    expect(result.error).toBeNull();
    expect(result.data).toBe(false);
    const noUser = await secretClient().rpc("mark_ticket_seen", {
      p_ticket_id: ticket.id,
    });
    expect(noUser.error).toMatchObject({ code: "P0001", message: "forbidden" });

    expect((await readTicket(ticket.id)).reassigned_unseen).toBe(true);
  });
});

describe("mark_ticket_seen: errores", () => {
  it("AT-32 mark_ticket_seen: un ticket ajeno o inexistente da ticket_not_found, un id nulo invalid_input y la clave secreta sin usuario forbidden", async () => {
    const { ticket } = await createTicket("reassigned"); // de Marc
    const { ticket: pending } = await createTicket("pending");

    const foreign = await markSeen("lucia", ticket.id);
    expect(foreign.error).toMatchObject({
      code: "P0001",
      message: "ticket_not_found",
    });
    const hidden = await markSeen("lucia", pending.id);
    expect(hidden.error?.message).toBe("ticket_not_found");
    const missing = await markSeen(
      "lucia",
      "00000000-0000-4000-8000-000000000000",
    );
    expect(missing.error?.message).toBe("ticket_not_found");
    const noId = await markSeen("lucia", null as never);
    expect(noId.error?.message).toBe("invalid_input");

    expect((await readTicket(ticket.id)).reassigned_unseen).toBe(true);
  });
});
