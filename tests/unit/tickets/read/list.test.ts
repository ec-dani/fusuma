import { describe, expect, it } from "vitest";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import { listTickets } from "../../../../src/server/tickets/read/list";
import { fakeClient, type Call } from "./fake-client";

const LUCIA = "00000000-0000-4000-8000-000000000001";

const LIST_ROW = {
  id: "t-1",
  subject: "Asunto",
  from_name: "Cliente",
  from_email: "cliente@example.com",
  received_at: "2026-02-02T08:58:00+00:00",
  category_code: "reservas",
  status: "new",
  assignee_id: LUCIA,
  classification_status: "classified",
  classification_source: "llm",
  model_confidence: "0.690",
  reviewed_at: null,
  reassigned_unseen: false,
};

function ok(rows: unknown[] = [LIST_ROW]) {
  return fakeClient({
    tickets: { data: rows, error: null },
    profiles: { data: [{ id: LUCIA, full_name: "Lucía Ferrer" }], error: null },
  });
}

const filterCalls = (calls: Call[]) =>
  calls
    .filter((call) => call.table === "tickets")
    .filter((call) => ["eq", "in", "lt", "is"].includes(call.method))
    .map((call) => [call.method, ...call.args]);

describe("listTickets: validación antes de consultar", () => {
  it.each([
    ["un estado desconocido", { status: "archived" }, 0.7],
    ["un responsable que no es uuid", { assigneeId: "no-es-uuid" }, 0.7],
    ["un umbral de 0", {}, 0],
    ["un umbral de 1", {}, 1],
    ["un umbral que no es número", {}, "0.7"],
  ])(
    "AT-24 %s da invalid_input y no llama al cliente",
    async (_name, filters, threshold) => {
      const { client, calls } = ok();

      const error = await listTickets(
        client,
        filters as never,
        threshold as never,
      ).catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(ReadError);
      expect((error as ReadError).code).toBe("invalid_input");
      expect(calls).toHaveLength(0);
    },
  );
});

describe("listTickets: consulta", () => {
  it("AT-24 sin filtros no añade condiciones y pide el orden por fecha descendente y por id", async () => {
    const { client, calls } = ok();

    await listTickets(client, {}, 0.7);

    expect(filterCalls(calls)).toEqual([]);
    expect(
      calls.filter((call) => call.method === "order").map((call) => call.args),
    ).toEqual([
      ["received_at", { ascending: false }],
      ["id", { ascending: false }],
    ]);
  });

  it("AT-24 estado, categoría y responsable se aplican como condiciones de la consulta", async () => {
    const { client, calls } = ok();

    await listTickets(
      client,
      { status: "in_progress", categoryCode: "reservas", assigneeId: LUCIA },
      0.7,
    );

    expect(filterCalls(calls)).toEqual([
      ["eq", "status", "in_progress"],
      ["eq", "category_code", "reservas"],
      ["eq", "assignee_id", LUCIA],
    ]);
  });

  it("AT-24 «Sin clasificar» filtra pending y failed", async () => {
    const { client, calls } = ok();

    await listTickets(client, { unclassified: true }, 0.7);

    expect(filterCalls(calls)).toEqual([
      ["in", "classification_status", ["pending", "failed"]],
    ]);
  });

  it("AT-28 «Baja confianza» usa la fórmula con el umbral recibido", async () => {
    const { client, calls } = ok();

    await listTickets(client, { lowConfidence: true }, 0.8);

    expect(filterCalls(calls)).toEqual([
      ["eq", "classification_source", "llm"],
      ["lt", "model_confidence", 0.8],
      ["is", "reviewed_at", null],
    ]);
  });

  it("AT-24 un filtro en false no añade condición", async () => {
    const { client, calls } = ok();

    await listTickets(
      client,
      { unclassified: false, lowConfidence: false },
      0.7,
    );

    expect(filterCalls(calls)).toEqual([]);
  });

  it("AT-24 mapea las filas con el nombre del responsable y la marca de baja confianza", async () => {
    const { client } = ok();

    const [item] = await listTickets(client, {}, 0.7);

    expect(item).toMatchObject({
      id: "t-1",
      assignee: { id: LUCIA, name: "Lucía Ferrer" },
      lowConfidence: true,
      unclassified: false,
    });
  });
});

describe("listTickets: errores", () => {
  it("AT-24 un error de la base lanza un error de lectura genérico", async () => {
    const { client } = fakeClient({
      tickets: { data: null, error: { message: "ASUNTO-SECRETO" } },
      profiles: { data: [], error: null },
    });

    const error = await listTickets(client, {}, 0.7).catch((c: unknown) => c);

    expect(error).toBeInstanceOf(ReadError);
    expect((error as ReadError).code).toBe("read_failed");
    expect((error as ReadError).message).not.toContain("ASUNTO-SECRETO");
  });

  it("AT-31 listTickets no recibe el usuario: tres parámetros y ningún filtro por usuario implícito", async () => {
    const { client, calls } = ok();

    await listTickets(client, {}, 0.7);

    expect(listTickets.length).toBe(3);
    expect(JSON.stringify(calls.map((call) => call.args))).not.toContain(
      "auth",
    );
  });
});
