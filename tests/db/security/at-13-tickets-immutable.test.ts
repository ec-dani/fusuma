import { describe, expect, it } from "vitest";
import { secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";

const IMMUTABLE_CHANGES: Array<[string, Record<string, unknown>]> = [
  ["source", { source: "manual_entry" }],
  ["external_id", { external_id: "otro-id" }],
  ["from_name", { from_name: "Otra persona" }],
  ["from_email", { from_email: "otra@example.com" }],
  ["subject", { subject: "Otro asunto" }],
  ["body", { body: "Otro cuerpo" }],
  ["received_at", { received_at: "2020-01-01T00:00:00Z" }],
  ["model_category_code", { model_category_code: "facturacion" }],
];

describe("Inmutabilidad de tickets con la clave secreta", () => {
  it("AT-13 cliente real: la clave secreta no cambia una columna inmutable", async () => {
    const { ticket } = await createTicket("llm");
    const client = secretClient();

    for (const [column, change] of IMMUTABLE_CHANGES) {
      const result = await client
        .from("tickets")
        .update(change)
        .eq("id", ticket.id);
      expect(result.error?.code, column).toBe("23000");
      expect(result.error?.message, column).toBe(
        `tickets_immutable_column: ${column}`,
      );
    }

    // Una columna mutable sí cambia y mueve updated_at; el valor enviado a mano se ignora.
    const before = await client
      .from("tickets")
      .select("updated_at")
      .eq("id", ticket.id)
      .single();
    const changed = await client
      .from("tickets")
      .update({ status: "in_progress", updated_at: "2000-01-01T00:00:00Z" })
      .eq("id", ticket.id)
      .select("status, updated_at")
      .single();
    expect(changed.error).toBeNull();
    expect(changed.data?.status).toBe("in_progress");
    expect(
      new Date(changed.data?.updated_at as string).getTime(),
    ).toBeGreaterThanOrEqual(
      new Date(before.data?.updated_at as string).getTime(),
    );
    expect(
      new Date(changed.data?.updated_at as string).getFullYear(),
    ).toBeGreaterThan(2000);

    // También un ticket sin clasificar rechaza el cambio de una columna del correo original.
    const pending = (await createTicket("pending")).ticket;
    const unset = await client
      .from("tickets")
      .update({ subject: "ya no se puede" })
      .eq("id", pending.id);
    expect(unset.error?.code).toBe("23000");
  });
});
