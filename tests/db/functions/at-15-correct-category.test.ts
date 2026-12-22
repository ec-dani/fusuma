import { describe, expect, it } from "vitest";
import { createTicket } from "../harness/factory";
import { readEvents, readTicket } from "./helpers";
import { as, userIds } from "./user-helpers";

export function correct(ticketId: string, category: string, action?: string) {
  return as("admin").then((client) =>
    client.rpc("correct_ticket_category", {
      p_ticket_id: ticketId,
      p_category: category,
      p_resolved_action: action ?? null,
    }),
  );
}

describe("correct_ticket_category", () => {
  it("AT-15 el administrador corrige reservas a facturacion: Marc es el responsable, sigue En curso, conserva la propuesta del modelo y queda revisado y marcado como Reasignado", async () => {
    const { ticket } = await createTicket("llm", { status: "in_progress" });
    const ids = await userIds();
    const before = await readTicket(ticket.id);

    const result = await correct(ticket.id, "facturacion");

    expect(result.error).toBeNull();
    expect(result.data).toBe(true);
    const after = await readTicket(ticket.id);
    expect(after).toMatchObject({
      category_code: "facturacion",
      assignee_id: ids.marc,
      status: "in_progress",
      reviewed_by: ids.admin,
      reassigned_unseen: true,
      model_category_code: before.model_category_code,
      model_confidence: before.model_confidence,
      classification_source: "llm",
    });
    expect(after.reviewed_at).not.toBeNull();
  });

  it("AT-15 hay un único evento category_corrected con categorías y responsables anterior y nuevo", async () => {
    const { ticket } = await createTicket("llm", { status: "in_progress" });
    const ids = await userIds();

    await correct(ticket.id, "facturacion");

    const events = await readEvents(ticket.id, "category_corrected");
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      actor_id: ids.admin,
      from_category_code: "reservas",
      to_category_code: "facturacion",
      from_assignee_id: ids.lucia,
      to_assignee_id: ids.marc,
      from_status: null,
      to_status: null,
    });
  });

  it("AT-15 Lucía deja de ver el ticket y su historial y Marc los ve completos", async () => {
    const { ticket } = await createTicket("llm");
    const lucia = await as("lucia");
    const marc = await as("marc");
    const visible = async (client: typeof lucia) =>
      (await client.from("tickets").select("id").eq("id", ticket.id)).data
        ?.length;
    expect(await visible(lucia)).toBe(1);

    await correct(ticket.id, "facturacion");

    expect(await visible(lucia)).toBe(0);
    expect(
      (
        await lucia
          .from("ticket_events")
          .select("id")
          .eq("ticket_id", ticket.id)
      ).data,
    ).toHaveLength(0);
    expect(await visible(marc)).toBe(1);
    const history = await marc
      .from("ticket_events")
      .select("type")
      .eq("ticket_id", ticket.id);
    expect(history.data?.map((e) => e.type).sort()).toEqual([
      "category_corrected",
      "classified",
      "created",
    ]);
  });
});
