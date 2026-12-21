import { describe, expect, it } from "vitest";
import { secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";

describe("Historial de solo inserción con clientes reales", () => {
  it("AT-35 cliente real: el historial rechaza UPDATE, DELETE y TRUNCATE con la clave secreta", async () => {
    const { events } = await createTicket("llm");
    const first = events[0];
    if (!first) throw new Error("la factoría no creó eventos");
    const client = secretClient();

    const update = await client
      .from("ticket_events")
      .update({ type: "classified" })
      .eq("id", first.id);
    expect(update.error?.code).toBe("23000");

    const noop = await client
      .from("ticket_events")
      .update({ type: first.type })
      .eq("id", first.id);
    expect(noop.error?.code).toBe("23000");

    const remove = await client
      .from("ticket_events")
      .delete()
      .eq("id", first.id);
    expect(remove.error?.code).toBe("23000");

    // TRUNCATE no dispara triggers de fila: se impide quitando el privilegio (DA-4 de T2-04).
    expect(() =>
      query(
        "do $$ begin set local role service_role; truncate public.ticket_events; end $$",
      ),
    ).toThrow(/permission denied|42501/);

    const stored = await client
      .from("ticket_events")
      .select("type")
      .eq("id", first.id)
      .single();
    expect(stored.data?.type).toBe(first.type);
  });
});
