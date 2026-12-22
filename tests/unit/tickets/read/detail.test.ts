import { describe, expect, it } from "vitest";
import { getTicketDetail } from "../../../../src/server/tickets/read/detail";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import { fakeClient } from "./fake-client";

const ID = "00000000-0000-4000-8000-0000000000aa";
const LUCIA = "00000000-0000-4000-8000-000000000001";

const TICKET = {
  id: ID,
  source: "email",
  from_name: "Cliente",
  from_email: "cliente@example.com",
  subject: "Asunto",
  body: "Línea 1\n\nLínea 2",
  received_at: "2026-02-02T08:58:00+00:00",
  classification_status: "classified",
  classification_source: "llm",
  category_code: "reservas",
  status: "new",
  assignee_id: LUCIA,
  model_category_code: "reservas",
  model_confidence: "0.690",
  model_reason: "Motivo.",
  model_id: "openai/gpt-prueba",
  prompt_version: "clasificador-v1",
  classified_at: "2026-02-02T09:00:00+00:00",
  reviewed_by: null,
  reviewed_at: null,
  reassigned_unseen: false,
};
const EVENT = {
  id: 1,
  type: "created",
  actor_id: null,
  from_status: null,
  to_status: null,
  from_category_code: null,
  to_category_code: null,
  from_assignee_id: null,
  to_assignee_id: null,
  details: null,
  created_at: "2026-02-02T08:58:00+00:00",
};

function ok(ticket: unknown = TICKET) {
  return fakeClient({
    tickets: { data: ticket, error: null },
    ticket_events: { data: [EVENT], error: null },
    profiles: { data: [{ id: LUCIA, full_name: "Lucía Ferrer" }], error: null },
  });
}

describe("getTicketDetail", () => {
  it("AT-22 devuelve el ticket con el cuerpo intacto, el responsable con nombre y sus eventos", async () => {
    const { client } = ok();

    const detail = await getTicketDetail(client, ID, 0.7);

    expect(detail?.ticket).toMatchObject({
      id: ID,
      body: "Línea 1\n\nLínea 2",
      assignee: { id: LUCIA, name: "Lucía Ferrer" },
      modelConfidence: 0.69,
      lowConfidence: true,
    });
    expect(detail?.events).toHaveLength(1);
    expect(detail?.events[0]?.actor).toBeNull();
  });

  it("AT-22 pide los eventos por fecha y por id ascendentes", async () => {
    const { client, calls } = ok();

    await getTicketDetail(client, ID, 0.7);

    expect(
      calls
        .filter(
          (call) => call.table === "ticket_events" && call.method === "order",
        )
        .map((call) => call.args),
    ).toEqual([
      ["created_at", { ascending: true }],
      ["id", { ascending: true }],
    ]);
  });

  it("AT-31 un ticket que no se ve (sin fila) da null", async () => {
    const { client } = ok(null);

    expect(await getTicketDetail(client, ID, 0.7)).toBeNull();
  });

  it.each([
    ["un id que no es uuid", "no-es-uuid", 0.7],
    ["un umbral de 0", ID, 0],
    ["un umbral de 1", ID, 1],
  ])(
    "AT-24 %s da invalid_input y no llama al cliente",
    async (_name, id, threshold) => {
      const { client, calls } = ok();

      const error = await getTicketDetail(client, id, threshold).catch(
        (c: unknown) => c,
      );

      expect(error).toBeInstanceOf(ReadError);
      expect((error as ReadError).code).toBe("invalid_input");
      expect(calls).toHaveLength(0);
    },
  );

  it.each(["tickets", "ticket_events", "profiles"])(
    "AT-24 un error de la base en %s lanza un error de lectura genérico",
    async (table) => {
      const results = {
        tickets: { data: TICKET, error: null },
        ticket_events: { data: [EVENT], error: null },
        profiles: { data: [], error: null },
        [table]: { data: null, error: { message: "CUERPO-SECRETO" } },
      };
      const { client } = fakeClient(results);

      const error = await getTicketDetail(client, ID, 0.7).catch(
        (c: unknown) => c,
      );

      expect(error).toBeInstanceOf(ReadError);
      expect((error as ReadError).message).not.toContain("CUERPO-SECRETO");
    },
  );
});
