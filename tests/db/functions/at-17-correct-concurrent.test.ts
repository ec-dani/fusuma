import { expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { readEvents } from "./helpers";
import { as } from "./user-helpers";

it("AT-17 dos correcciones simultáneas a la misma categoría generan un solo evento", async () => {
  const { ticket } = await createTicket("llm");
  const admin = await as("admin");
  const call = () =>
    admin.rpc("correct_ticket_category", {
      p_ticket_id: ticket.id,
      p_category: "facturacion",
      p_resolved_action: null,
    });

  const results = await Promise.all([call(), call()]);

  expect(results.map((r) => r.error)).toEqual([null, null]);
  expect(results.map((r) => r.data).sort()).toEqual([false, true]);
  expect(await readEvents(ticket.id, "category_corrected")).toHaveLength(1);
});
