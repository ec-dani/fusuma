import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { getBoard } from "../../../src/server/tickets/read/board";
import { getTicketDetail } from "../../../src/server/tickets/read/detail";
import { anonClient, clientFor, secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";

const ADMIN = "admin@nomadia.example";
const LUCIA = "lucia.ferrer@nomadia.example";
const MARC = "marc.oliver@nomadia.example";
const BODY = "Primera línea\n\nSegunda línea";

let luciaId = "";
let marcId = "";
let ticketId = "";
let extra: number[] = [];
let factoryEvents: number[] = [];

async function profileId(name: string): Promise<string> {
  const { data, error } = await secretClient()
    .from("profiles")
    .select("id")
    .eq("full_name", name)
    .single();
  if (error) throw error;
  return data.id as string;
}

async function addEvent(createdAt: string, to: string): Promise<number> {
  const { data, error } = await secretClient()
    .from("ticket_events")
    .insert({
      ticket_id: ticketId,
      type: "status_changed",
      actor_id: luciaId,
      from_status: "new",
      to_status: to,
      created_at: createdAt,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as number;
}

beforeAll(async () => {
  luciaId = await profileId("Lucía Ferrer");
  marcId = await profileId("Marc Oliver");
  const created = await createTicket("llm", {
    subject: `detalle ${randomUUID()}`,
    body: BODY,
  });
  ticketId = created.ticket.id;
  factoryEvents = created.events.map((event) => event.id);
  // Insertados en un orden distinto del cronológico; e2 y e3 comparten fecha.
  const e1 = await addEvent("2031-02-01T10:00:00+00:00", "in_progress");
  const e2 = await addEvent("2031-01-01T10:00:00+00:00", "waiting_customer");
  const e3 = await addEvent("2031-01-01T10:00:00+00:00", "resolved");
  extra = [e1, e2, e3];
}, 120_000);

describe("getTicketDetail", () => {
  it("AT-22 devuelve el ticket con el cuerpo intacto y el historial en orden cronológico, con el nombre del actor", async () => {
    const detail = await getTicketDetail(await clientFor(LUCIA), ticketId, 0.7);

    expect(detail?.ticket).toMatchObject({
      id: ticketId,
      body: BODY,
      fromName: "Cliente de prueba",
      fromEmail: "cliente.prueba@example.com",
      categoryCode: "reservas",
      modelCategoryCode: "reservas",
      modelConfidence: 0.95,
      status: "new",
      assignee: { id: luciaId, name: "Lucía Ferrer" },
      reviewedBy: null,
      reassignedUnseen: false,
      lowConfidence: false,
      unclassified: false,
    });
    const [e1, e2, e3] = extra;
    expect(detail?.events.map((event) => event.id)).toEqual([
      ...factoryEvents,
      e2,
      e3,
      e1,
    ]);
    const first = detail?.events[0];
    expect(first?.type).toBe("created");
    expect(first?.actor).toBeNull();
    const changed = detail?.events.find((event) => event.id === e1);
    expect(changed?.actor).toEqual({ id: luciaId, name: "Lucía Ferrer" });
    expect(changed?.toStatus).toBe("in_progress");
  });

  it("AT-31 otro responsable y un id inexistente dan el mismo resultado, null; el administrador lo ve", async () => {
    const other = await getTicketDetail(await clientFor(MARC), ticketId, 0.7);
    const missing = await getTicketDetail(
      await clientFor(MARC),
      randomUUID(),
      0.7,
    );
    const admin = await getTicketDetail(await clientFor(ADMIN), ticketId, 0.7);

    expect(other).toBeNull();
    expect(missing).toBeNull();
    expect(admin?.ticket.id).toBe(ticketId);
  });

  it("AT-31 anon no obtiene el ticket", async () => {
    const outcome = await getTicketDetail(anonClient(), ticketId, 0.7).then(
      (detail) => detail,
      () => null,
    );

    expect(outcome).toBeNull();
  });

  it("AT-31 tras reasignar el ticket, el responsable anterior deja de verlo y el nuevo lo ve con todo su historial", async () => {
    const before = await getTicketDetail(await clientFor(LUCIA), ticketId, 0.7);
    const eventCount = before?.events.length ?? 0;

    const update = await secretClient()
      .from("tickets")
      .update({
        assignee_id: marcId,
        category_code: "facturacion",
        reassigned_unseen: true,
      })
      .eq("id", ticketId);
    expect(update.error).toBeNull();

    const old = await getTicketDetail(await clientFor(LUCIA), ticketId, 0.7);
    const boardOld = await getBoard(await clientFor(LUCIA));
    const fresh = await getTicketDetail(await clientFor(MARC), ticketId, 0.7);

    expect(old).toBeNull();
    expect(
      boardOld
        .flatMap((column) => column.tickets)
        .some((card) => card.id === ticketId),
    ).toBe(false);
    expect(fresh?.ticket.assignee).toEqual({ id: marcId, name: "Marc Oliver" });
    expect(fresh?.ticket.reassignedUnseen).toBe(true);
    expect(fresh?.events).toHaveLength(eventCount);
  });
});
