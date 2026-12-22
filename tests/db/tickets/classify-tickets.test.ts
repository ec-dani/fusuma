import { describe, expect, it } from "vitest";
import { createFakeClassifier } from "../../../src/server/classifier/fake";
import { classifyTickets } from "../../../src/server/tickets/classify-tickets";
import { secretClient } from "../harness/clients";
import { createTicket, type TicketRow } from "../harness/factory";

const toInput = (ticket: TicketRow) => ({
  id: ticket.id,
  subject: String(ticket.subject),
  body: String(ticket.body),
});

async function statusOf(ids: string[]) {
  const { data, error } = await secretClient()
    .from("tickets")
    .select(
      "id, classification_status, status, assignee_id, last_classification_error",
    )
    .in("id", ids);
  if (error) throw new Error(error.message);
  return new Map((data ?? []).map((row) => [row.id as string, row]));
}

async function classifiedEvents(ticketId: string) {
  const { data, error } = await secretClient()
    .from("ticket_events")
    .select("id")
    .eq("ticket_id", ticketId)
    .eq("type", "classified");
  if (error) throw new Error(error.message);
  return data ?? [];
}

describe("classifyTickets contra la base real", () => {
  it("AT-05 servicio con la base: 50 tickets con 3 fallos quedan 47 clasificados y 3 sin clasificar", async () => {
    const tickets: TicketRow[] = [];
    for (let i = 0; i < 50; i += 1) {
      tickets.push((await createTicket("pending")).ticket);
    }
    const failing = [tickets[3], tickets[20], tickets[41]].map(
      (t) => t?.id ?? "",
    );
    const classifier = createFakeClassifier({
      default: { category: "reservas" },
      byTicketId: Object.fromEntries(
        failing.map((id) => [id, { error: "provider_error" as const }]),
      ),
    });

    const report = await classifyTickets(
      { db: secretClient(), classifier, concurrency: 5 },
      tickets.map(toInput),
    );

    expect(report).toMatchObject({ classified: 47, failed: 3, notSaved: 0 });
    const rows = await statusOf(tickets.map((t) => t.id));
    const byState = (state: string) =>
      [...rows.values()].filter((row) => row.classification_status === state);
    expect(byState("classified")).toHaveLength(47);
    expect(
      byState("failed")
        .map((row) => row.id)
        .sort(),
    ).toEqual([...failing].sort());
    for (const row of byState("failed")) {
      expect(row.last_classification_error).toBe("provider_error");
    }
  });

  it("AT-05 servicio con la base: un ticket que quedó pendiente se clasifica al volver a ejecutar", async () => {
    const first = (await createTicket("pending")).ticket;
    const second = (await createTicket("pending")).ticket;
    const classifier = createFakeClassifier({
      default: { category: "acceso" },
    });
    const deps = { db: secretClient(), classifier, concurrency: 5 };

    await classifyTickets(deps, [toInput(first)]);
    expect(
      (await statusOf([second.id])).get(second.id)?.classification_status,
    ).toBe("pending");

    const report = await classifyTickets(deps, [
      toInput(first),
      toInput(second),
    ]);
    expect(report).toMatchObject({ classified: 1, alreadyClassified: 1 });
    expect((await statusOf([second.id])).get(second.id)).toMatchObject({
      classification_status: "classified",
      status: "new",
    });
  });

  it("AT-10 servicio con la base: un ticket fallido se reclasifica y una segunda ejecución lo ignora", async () => {
    const { ticket } = await createTicket("failed");
    const classifier = createFakeClassifier({
      default: { category: "incidencias" },
    });
    const deps = { db: secretClient(), classifier, concurrency: 5 };

    const first = await classifyTickets(deps, [toInput(ticket)]);
    expect(first).toMatchObject({ classified: 1, failed: 0 });
    const stored = (await statusOf([ticket.id])).get(ticket.id);
    expect(stored).toMatchObject({
      classification_status: "classified",
      status: "new",
      last_classification_error: null,
    });
    expect(stored?.assignee_id).not.toBeNull();

    const second = await classifyTickets(deps, [toInput(ticket)]);
    expect(second).toMatchObject({ classified: 0, alreadyClassified: 1 });
    expect(await classifiedEvents(ticket.id)).toHaveLength(1);
  });
});
