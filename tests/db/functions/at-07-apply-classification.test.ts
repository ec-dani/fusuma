import { describe, expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import {
  applyArgs,
  applyClassification,
  categoryOwner,
  readEvents,
  readTicket,
  VALID_REASON,
} from "./helpers";

describe("apply_ticket_classification", () => {
  it("AT-07 apply guarda la propuesta, asigna al responsable y registra el evento", async () => {
    const { ticket } = await createTicket("pending");
    const owner = await categoryOwner("facturacion");

    const result = await applyClassification(
      applyArgs(ticket.id, { p_attempts: 2 }),
    );
    expect(result.error).toBeNull();
    expect(result.data).toBe(true);

    const stored = await readTicket(ticket.id);
    expect(stored).toMatchObject({
      classification_status: "classified",
      classification_source: "llm",
      category_code: "facturacion",
      model_category_code: "facturacion",
      assignee_id: owner,
      status: "new",
      model_reason: VALID_REASON,
      model_id: "test/model",
      prompt_version: "v1",
      classification_attempts: 2,
      last_classification_error: null,
      reassigned_unseen: false,
    });
    expect(Number(stored.model_confidence)).toBe(0.823);
    expect(stored.classified_at).not.toBeNull();

    const events = await readEvents(ticket.id, "classified");
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      actor_id: null,
      to_category_code: "facturacion",
      to_assignee_id: owner,
      to_status: "new",
      details: {
        confidence: 0.823,
        model_id: "test/model",
        prompt_version: "v1",
        attempts: 2,
      },
    });
  });

  it("AT-10 apply sobre un ticket fallido lo clasifica y una segunda aplicación se ignora", async () => {
    const { ticket } = await createTicket("failed");
    const before = await readTicket(ticket.id);
    expect(before.classification_status).toBe("failed");
    expect(before.last_classification_error).not.toBeNull();

    const first = await applyClassification(applyArgs(ticket.id));
    expect(first.data).toBe(true);
    const classified = await readTicket(ticket.id);
    expect(classified).toMatchObject({
      classification_status: "classified",
      status: "new",
      last_classification_error: null,
    });
    expect(classified.classification_attempts).toBe(
      Number(before.classification_attempts) + 1,
    );

    const second = await applyClassification(
      applyArgs(ticket.id, { p_category: "reservas", p_attempts: 3 }),
    );
    expect(second.error).toBeNull();
    expect(second.data).toBe(false);
    expect(await readTicket(ticket.id)).toEqual(classified);
    expect(await readEvents(ticket.id, "classified")).toHaveLength(1);
  });

  it("AT-10 dos apply simultáneos clasifican una sola vez", async () => {
    const { ticket } = await createTicket("pending");

    const results = await Promise.all([
      applyClassification(applyArgs(ticket.id)),
      applyClassification(applyArgs(ticket.id, { p_category: "reservas" })),
    ]);

    expect(results.map((result) => result.error)).toEqual([null, null]);
    expect(results.map((result) => result.data).sort()).toEqual([false, true]);
    expect(await readEvents(ticket.id, "classified")).toHaveLength(1);
  });
});
