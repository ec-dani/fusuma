import { describe, expect, it } from "vitest";
import { anonClient, clientFor } from "../harness/clients";
import { createTicket } from "../harness/factory";

const ADMIN = "admin@nomadia.example";
const LUCIA = "lucia.ferrer@nomadia.example";
const MARC = "marc.oliver@nomadia.example";
const IRENE = "irene.salas@nomadia.example";

async function visibleTickets(email: string, ids: string[]): Promise<string[]> {
  const client = await clientFor(email);
  const result = await client.from("tickets").select("id").in("id", ids);
  expect(result.error, email).toBeNull();
  return (result.data ?? []).map((row) => row.id as string).sort();
}

async function visibleEvents(
  email: string,
  ticketIds: string[],
): Promise<string[]> {
  const client = await clientFor(email);
  const result = await client
    .from("ticket_events")
    .select("ticket_id")
    .in("ticket_id", ticketIds);
  expect(result.error, email).toBeNull();
  return [
    ...new Set((result.data ?? []).map((row) => row.ticket_id as string)),
  ].sort();
}

describe("Aislamiento de lectura con clientes reales", () => {
  it("AT-31 cliente real: cada responsable ve solo sus tickets y eventos", async () => {
    const lucia = (await createTicket("llm")).ticket.id;
    const marc = (await createTicket("llm", { category_code: "facturacion" }))
      .ticket.id;
    const pending = (await createTicket("pending")).ticket.id;
    const all = [lucia, marc, pending];

    expect(await visibleTickets(LUCIA, all)).toEqual([lucia]);
    expect(await visibleTickets(MARC, all)).toEqual([marc]);
    expect(await visibleTickets(IRENE, all)).toEqual([]);
    expect(await visibleTickets(ADMIN, all)).toEqual([...all].sort());

    expect(await visibleEvents(LUCIA, all)).toEqual([lucia]);
    expect(await visibleEvents(MARC, all)).toEqual([marc]);
    expect(await visibleEvents(ADMIN, all)).toEqual([...all].sort());

    // `anon` no tiene privilegios de tabla (DA-5 de T2-04): 42501, no «0 filas».
    const anon = anonClient();
    expect((await anon.from("tickets").select("id")).error?.code).toBe("42501");
    expect((await anon.from("ticket_events").select("id")).error?.code).toBe(
      "42501",
    );
  });
});
