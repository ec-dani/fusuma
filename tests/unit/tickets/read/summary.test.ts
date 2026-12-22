import { describe, expect, it } from "vitest";
import { ReadError } from "../../../../src/server/tickets/read/errors";
import { getSummary } from "../../../../src/server/tickets/read/summary";
import { fakeClient } from "./fake-client";

const LUCIA = "00000000-0000-4000-8000-000000000001";
const MARC = "00000000-0000-4000-8000-000000000002";
const ADMIN = "00000000-0000-4000-8000-000000000009";

const PROFILES = [
  { id: MARC, full_name: "Marc Oliver", role: "owner" },
  { id: LUCIA, full_name: "Lucía Ferrer", role: "owner" },
  { id: ADMIN, full_name: "Administración Soporte", role: "admin" },
];

function summary(rows: unknown[]) {
  return fakeClient({
    ticket_summary: { data: rows, error: null },
    profiles: { data: PROFILES, error: null },
  });
}

describe("getSummary", () => {
  it("AT-25 arma la tabla cruzada con ceros, totales y la fila sin clasificar", async () => {
    const { client } = summary([
      { status: "new", assignee_id: LUCIA, ticket_count: 2 },
      { status: "resolved", assignee_id: LUCIA, ticket_count: "1" },
      { status: "in_progress", assignee_id: MARC, ticket_count: 4 },
      { status: null, assignee_id: null, ticket_count: 3 },
    ]);

    const table = await getSummary(client);

    expect(table.rows).toEqual([
      {
        assignee: { id: LUCIA, name: "Lucía Ferrer" },
        byStatus: { new: 2, in_progress: 0, waiting_customer: 0, resolved: 1 },
        total: 3,
      },
      {
        assignee: { id: MARC, name: "Marc Oliver" },
        byStatus: { new: 0, in_progress: 4, waiting_customer: 0, resolved: 0 },
        total: 4,
      },
    ]);
    expect(table.unclassified).toBe(3);
    expect(table.totalsByStatus).toEqual({
      new: 2,
      in_progress: 4,
      waiting_customer: 0,
      resolved: 1,
    });
    expect(table.total).toBe(10);
  });

  it("AT-25 un responsable sin tickets sale con ceros y un asignado que no es owner también aparece", async () => {
    const { client } = summary([
      { status: "new", assignee_id: ADMIN, ticket_count: 1 },
    ]);

    const table = await getSummary(client);

    expect(table.rows.map((row) => [row.assignee.name, row.total])).toEqual([
      ["Administración Soporte", 1],
      ["Lucía Ferrer", 0],
      ["Marc Oliver", 0],
    ]);
    expect(table.unclassified).toBe(0);
    expect(table.total).toBe(1);
  });

  it("AT-25 sin ningún dato todo son ceros", async () => {
    const { client } = summary([]);

    const table = await getSummary(client);

    expect(table.total).toBe(0);
    expect(table.unclassified).toBe(0);
    expect(table.rows.every((row) => row.total === 0)).toBe(true);
  });

  it.each(["ticket_summary", "profiles"])(
    "AT-24 un error de la base en %s lanza un error de lectura genérico",
    async (table) => {
      const { client } = fakeClient({
        ticket_summary: { data: [], error: null },
        profiles: { data: PROFILES, error: null },
        [table]: { data: null, error: { message: "DETALLE-SECRETO" } },
      });

      const error = await getSummary(client).catch((c: unknown) => c);

      expect(error).toBeInstanceOf(ReadError);
      expect((error as ReadError).code).toBe("read_failed");
      expect((error as ReadError).message).not.toContain("DETALLE-SECRETO");
    },
  );

  it("AT-31 lee de la vista ticket_summary y no recibe ni filtra por usuario", async () => {
    const { client, calls } = summary([]);

    await getSummary(client);

    expect(getSummary.length).toBe(1);
    expect(calls.some((call) => call.table === "tickets")).toBe(false);
    expect(calls.some((call) => call.table === "ticket_summary")).toBe(true);
  });
});
