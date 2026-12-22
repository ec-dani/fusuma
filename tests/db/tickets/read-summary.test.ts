import { beforeAll, describe, expect, it } from "vitest";
import { TICKET_STATUSES } from "../../../src/domain/enums";
import { getSummary } from "../../../src/server/tickets/read/summary";
import { anonClient, clientFor } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";
import { emptyTickets } from "../functions/import-helpers";

const ADMIN = "admin@nomadia.example";
const LUCIA = "lucia.ferrer@nomadia.example";

/** Oráculo: recuento por SQL como superusuario, sin RLS ni la vista. */
function count(where: string): number {
  const [row] = query(
    `select count(*)::int as n from public.tickets where ${where}`,
  );
  return Number(row?.n);
}

beforeAll(async () => {
  emptyTickets();
  await createTicket("pending");
  await createTicket("pending");
  await createTicket("failed");
  await createTicket("llm");
  await createTicket("llm", { status: "in_progress" });
  await createTicket("llm", { category_code: "facturacion" });
  await createTicket("manual", { category_code: "incidencias" });
  await createTicket("resolved");
}, 120_000);

describe("getSummary", () => {
  it("AT-25 el administrador obtiene un resumen que coincide con el recuento por SQL, celda a celda", async () => {
    const table = await getSummary(await clientFor(ADMIN));

    const owners = query(
      `select id::text as id from public.profiles where role = 'owner'`,
    ).map((row) => String(row.id));
    expect(table.rows.map((row) => row.assignee.id).sort()).toEqual(
      [...owners].sort(),
    );
    for (const row of table.rows) {
      for (const status of TICKET_STATUSES) {
        expect(row.byStatus[status], `${row.assignee.name} ${status}`).toBe(
          count(`assignee_id = '${row.assignee.id}' and status = '${status}'`),
        );
      }
      expect(row.total).toBe(count(`assignee_id = '${row.assignee.id}'`));
    }
    for (const status of TICKET_STATUSES) {
      expect(table.totalsByStatus[status]).toBe(count(`status = '${status}'`));
    }
    expect(table.unclassified).toBe(
      count(`classification_status in ('pending', 'failed')`),
    );
    expect(table.unclassified).toBe(3);
    expect(table.total).toBe(count("true"));
    expect(table.total).toBe(8);
  });

  it("AT-25 el resumen incluye a todos los responsables aunque no tengan tickets", async () => {
    const table = await getSummary(await clientFor(ADMIN));

    expect(table.rows.map((row) => row.assignee.name)).toEqual([
      "Dani Pons",
      "Irene Salas",
      "Lucía Ferrer",
      "Marc Oliver",
    ]);
    const dani = table.rows.find((row) => row.assignee.name === "Dani Pons");
    expect(dani?.total).toBe(0);
    expect(dani?.byStatus).toEqual({
      new: 0,
      in_progress: 0,
      waiting_customer: 0,
      resolved: 0,
    });
  });

  it("AT-31 un responsable solo cuenta sus tickets y no ve la fila de sin clasificar", async () => {
    const table = await getSummary(await clientFor(LUCIA));

    const lucia = table.rows.find(
      (row) => row.assignee.name === "Lucía Ferrer",
    );
    expect(lucia?.total).toBe(count(`assignee_id = '${lucia?.assignee.id}'`));
    expect(table.unclassified).toBe(0);
    for (const row of table.rows) {
      if (row.assignee.name !== "Lucía Ferrer") expect(row.total).toBe(0);
    }
  });

  it("AT-31 anon no obtiene ningún recuento", async () => {
    const outcome = await getSummary(anonClient()).then(
      (table) => table.total,
      () => 0,
    );

    expect(outcome).toBe(0);
  });
});
