import { describe, expect, it } from "vitest";
import { CLASSIFIER_ERROR_CODES } from "../../../src/server/classifier/contract";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket, recordFailure } from "./helpers";

describe("record_classification_failure: argumentos y estado", () => {
  it("AT-13 record_failure rechaza código fuera de la lista, menos de un intento y ticket clasificado", async () => {
    const { ticket } = await createTicket("pending");
    const before = await readTicket(ticket.id);
    const eventsBefore = await readEvents(ticket.id);

    for (const [name, code, attempts] of [
      ["código desconocido", "otro_error", 1],
      ["código vacío", "", 1],
      ["cero intentos", "timeout", 0],
    ] as const) {
      const result = await recordFailure(ticket.id, code, attempts);
      expect(result.error?.code, name).toBe("P0001");
      expect(result.error?.message, name).toBe("invalid_input");
    }
    expect(await readTicket(ticket.id)).toEqual(before);
    expect(await readEvents(ticket.id)).toEqual(eventsBefore);

    const missing = await recordFailure(
      "00000000-0000-4000-8000-000000000000",
      "timeout",
      1,
    );
    expect(missing.error?.code).toBe("P0001");
    expect(missing.error?.message).toBe("ticket_not_found");

    const classified = (await createTicket("llm")).ticket;
    const stored = await readTicket(classified.id);
    const stale = await recordFailure(classified.id, "timeout", 3);
    expect(stale.error).toBeNull();
    expect(stale.data).toBe(false);
    expect(await readTicket(classified.id)).toEqual(stored);
  });

  it("AT-13 record_failure acepta los seis códigos del clasificador", async () => {
    expect(CLASSIFIER_ERROR_CODES).toHaveLength(6);
    for (const code of CLASSIFIER_ERROR_CODES) {
      const { ticket } = await createTicket("pending");
      const result = await recordFailure(ticket.id, code, 1);
      expect(result.error, code).toBeNull();
      expect(result.data, code).toBe(true);
    }
  });
});
