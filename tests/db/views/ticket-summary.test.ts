import { beforeAll, describe, expect, it } from "vitest";
import { anonClient, clientFor } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";
import { emptyTickets } from "../functions/import-helpers";

type SummaryRow = {
  status: string | null;
  assignee_id: string | null;
  ticket_count: number;
};

const ADMIN = "admin@nomadia.example";
const LUCIA = "lucia.ferrer@nomadia.example";

function sortRows(rows: SummaryRow[]): SummaryRow[] {
  return [...rows].sort((a, b) =>
    `${a.assignee_id}|${a.status}`.localeCompare(
      `${b.assignee_id}|${b.status}`,
    ),
  );
}

/** Recuento de referencia hecho por SQL como superusuario, sin RLS. */
function reference(where = "true"): SummaryRow[] {
  return query(
    `select status::text as status, assignee_id::text as assignee_id,
            count(*)::int as ticket_count
       from public.tickets where ${where} group by status, assignee_id`,
  ) as unknown as SummaryRow[];
}

describe("ticket_summary: catálogo", () => {
  it("TP-04 la vista es security_invoker, authenticated solo lee y anon no tiene nada", () => {
    const [view] = query(
      `select c.reloptions::text[] as reloptions
         from pg_catalog.pg_class c
         join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relname = 'ticket_summary' and c.relkind = 'v'`,
    );
    expect(view?.reloptions as string[]).toContain("security_invoker=true");

    const table = query(
      `select grantee, privilege_type from information_schema.table_privileges
        where table_schema = 'public' and table_name = 'ticket_summary'
          and grantee in ('anon', 'authenticated')`,
    );
    expect(table).toEqual([
      { grantee: "authenticated", privilege_type: "SELECT" },
    ]);

    const columns = query(
      `select grantee, privilege_type, column_name from information_schema.column_privileges
        where table_schema = 'public' and table_name = 'ticket_summary'
          and grantee in ('anon', 'authenticated')`,
    );
    expect(columns.filter((row) => row.grantee === "anon")).toEqual([]);
    expect(
      columns
        .map((row) => [row.grantee, row.privilege_type, row.column_name])
        .sort(),
    ).toEqual([
      ["authenticated", "SELECT", "assignee_id"],
      ["authenticated", "SELECT", "status"],
      ["authenticated", "SELECT", "ticket_count"],
    ]);
  });
});

describe("ticket_summary: recuento", () => {
  let luciaId = "";

  beforeAll(async () => {
    emptyTickets();
    await createTicket("pending");
    await createTicket("pending");
    await createTicket("failed");
    await createTicket("llm");
    await createTicket("llm");
    await createTicket("llm", { category_code: "facturacion" });
    await createTicket("manual", { category_code: "incidencias" });
    await createTicket("resolved");
    const [lucia] = query(
      `select id::text as id from public.profiles where role = 'owner'
          and id = (select owner_id from public.categories where code = 'reservas')`,
    );
    luciaId = String(lucia?.id);
  });

  it("AT-25 el administrador ve el recuento de referencia, con la fila sin clasificar", async () => {
    const client = await clientFor(ADMIN);

    const { data, error } = await client.from("ticket_summary").select("*");

    expect(error).toBeNull();
    const rows = data as SummaryRow[];
    expect(sortRows(rows)).toEqual(sortRows(reference()));
    expect(
      rows.filter((row) => row.status === null && row.assignee_id === null),
    ).toEqual([{ status: null, assignee_id: null, ticket_count: 3 }]);
    expect(rows.reduce((sum, row) => sum + row.ticket_count, 0)).toBe(8);
  });

  it("AT-31 un responsable solo cuenta sus tickets y anon no recibe nada", async () => {
    const client = await clientFor(LUCIA);

    const { data, error } = await client.from("ticket_summary").select("*");

    expect(error).toBeNull();
    const rows = data as SummaryRow[];
    expect(sortRows(rows)).toEqual(
      sortRows(reference(`assignee_id = '${luciaId}'`)),
    );
    expect(rows.every((row) => row.assignee_id === luciaId)).toBe(true);
    expect(rows.some((row) => row.status === null)).toBe(false);

    const anon = await anonClient().from("ticket_summary").select("*");
    expect(anon.error?.code).toBe("42501");
  });
});
