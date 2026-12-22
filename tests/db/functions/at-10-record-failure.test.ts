import { expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket, recordFailure } from "./helpers";

it("AT-10 record_failure marca el ticket como fallido y suma intentos", async () => {
  const { ticket } = await createTicket("pending");

  const first = await recordFailure(ticket.id, "timeout", 3);
  expect(first.error).toBeNull();
  expect(first.data).toBe(true);

  expect(await readTicket(ticket.id)).toMatchObject({
    classification_status: "failed",
    classification_attempts: 3,
    last_classification_error: "timeout",
    category_code: null,
    assignee_id: null,
    status: null,
    classification_source: null,
  });
  const events = await readEvents(ticket.id, "classification_failed");
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    actor_id: null,
    details: { error_code: "timeout", attempts: 3 },
  });

  const second = await recordFailure(ticket.id, "provider_error", 3);
  expect(second.data).toBe(true);
  expect(await readTicket(ticket.id)).toMatchObject({
    classification_status: "failed",
    classification_attempts: 6,
    last_classification_error: "provider_error",
  });
  expect(await readEvents(ticket.id, "classification_failed")).toHaveLength(2);
});
