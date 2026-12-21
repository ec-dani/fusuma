import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { anonClient, clientFor, secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";

// Filtro que no casa con ninguna fila, del tipo de cada clave, y un cambio con una columna real (un UPDATE vacío no llega a la base).
const TABLES = {
  tickets: ["id", "00000000-0000-4000-8000-000000000000", { subject: "x" }],
  ticket_events: ["id", 0, { details: {} }],
  profiles: ["id", "00000000-0000-4000-8000-000000000000", { full_name: "x" }],
  categories: ["code", "ninguna", { name: "x" }],
} as const;

async function writeAttempts(client: SupabaseClient, ticketId: string) {
  const codes: Record<string, string | undefined> = {};
  for (const [table, [column, value, change]] of Object.entries(TABLES)) {
    const insert = await client.from(table).insert({});
    const update = await client.from(table).update(change).eq(column, value);
    const remove = await client.from(table).delete().eq(column, value);
    codes[`${table} insert`] = insert.error?.code;
    codes[`${table} update`] = update.error?.code;
    codes[`${table} delete`] = remove.error?.code;
  }
  // Un UPDATE y un DELETE sobre una fila que existe, no solo un filtro vacío.
  const real = await client
    .from("tickets")
    .update({ subject: "cambiado" })
    .eq("id", ticketId);
  codes["tickets update real"] = real.error?.code;
  const gone = await client.from("tickets").delete().eq("id", ticketId);
  codes["tickets delete real"] = gone.error?.code;
  return codes;
}

describe("Escritura directa con clientes reales", () => {
  it("AT-32 cliente real: INSERT, UPDATE y DELETE directos reciben 42501", async () => {
    const { ticket } = await createTicket("llm");

    for (const [name, client] of [
      ["anon", anonClient()],
      ["lucia", await clientFor("lucia.ferrer@nomadia.example")],
      ["admin", await clientFor("admin@nomadia.example")],
    ] as const) {
      const codes = await writeAttempts(client, ticket.id);
      for (const [attempt, code] of Object.entries(codes)) {
        expect(code, `${name}: ${attempt}`).toBe("42501");
      }
    }

    // La clave secreta sí inserta, y el ticket sigue intacto tras los intentos anteriores.
    const created = await createTicket("pending");
    expect(created.ticket.id).toBeDefined();
    const stored = await secretClient()
      .from("tickets")
      .select("subject")
      .eq("id", ticket.id)
      .single();
    expect(stored.data?.subject).toBe(ticket.subject);
  });
});
