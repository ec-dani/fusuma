import { describe, expect, it } from "vitest";
import { anonClient, clientFor } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { applyArgs } from "./helpers";

describe("EXECUTE de las funciones de sistema", () => {
  it("AT-32 apply: un usuario autenticado y anon reciben 42501", async () => {
    const { ticket } = await createTicket("pending");
    const args = applyArgs(ticket.id);

    for (const [name, client] of [
      ["anon", anonClient()],
      ["lucia", await clientFor("lucia.ferrer@nomadia.example")],
      ["admin", await clientFor("admin@nomadia.example")],
    ] as const) {
      const result = await client.rpc("apply_ticket_classification", args);
      expect(result.error?.code, name).toBe("42501");
    }
  });
});
