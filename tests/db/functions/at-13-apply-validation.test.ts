import { describe, expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import {
  applyArgs,
  applyClassification,
  readEvents,
  readTicket,
  type ApplyArgs,
} from "./helpers";

const INVALID: Array<[string, Partial<ApplyArgs>]> = [
  ["confianza 1.2", { p_confidence: 1.2 }],
  ["confianza -0.1", { p_confidence: -0.1 }],
  ["categoría inexistente", { p_category: "no_existe" }],
  ["motivo vacío", { p_reason: "" }],
  ["motivo de 501 caracteres", { p_reason: "r".repeat(501) }],
  ["modelo vacío", { p_model_id: "" }],
  ["versión del prompt vacía", { p_prompt_version: "" }],
  ["cero intentos", { p_attempts: 0 }],
];

const VALID_LIMITS: Array<[string, Partial<ApplyArgs>]> = [
  ["confianza 0", { p_confidence: 0 }],
  ["confianza 1", { p_confidence: 1 }],
  ["motivo de 500 caracteres", { p_reason: "r".repeat(500) }],
  ["un intento", { p_attempts: 1 }],
];

describe("apply_ticket_classification: argumentos", () => {
  it("AT-13 apply rechaza argumentos inválidos sin tocar el ticket", async () => {
    const { ticket } = await createTicket("pending");
    const before = await readTicket(ticket.id);
    const eventsBefore = await readEvents(ticket.id);

    for (const [name, overrides] of INVALID) {
      const result = await applyClassification(applyArgs(ticket.id, overrides));
      expect(result.error?.code, name).toBe("P0001");
      expect(result.error?.message, name).toBe("invalid_input");
    }
    expect(await readTicket(ticket.id)).toEqual(before);
    expect(await readEvents(ticket.id)).toEqual(eventsBefore);

    const missing = await applyClassification(
      applyArgs("00000000-0000-4000-8000-000000000000"),
    );
    expect(missing.error?.code).toBe("P0001");
    expect(missing.error?.message).toBe("ticket_not_found");
  });

  it("AT-13 apply acepta los límites válidos", async () => {
    for (const [name, overrides] of VALID_LIMITS) {
      const { ticket } = await createTicket("pending");
      const result = await applyClassification(applyArgs(ticket.id, overrides));
      expect(result.error, name).toBeNull();
      expect(result.data, name).toBe(true);
    }
  });
});
