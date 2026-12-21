import { beforeEach, describe, expect, it } from "vitest";
import { anonClient, clientFor, secretClient } from "../harness/clients";
import { query } from "../harness/sql";
import {
  countRows,
  emptyTickets,
  importAsSystem,
  importEmails,
  poolBatch,
} from "./import-helpers";

describe("import_email_tickets: privilegios", () => {
  it("TP-04 es SECURITY DEFINER con search_path vacío y EXECUTE solo para service_role", () => {
    const [row] = query(
      `select p.prosecdef,
              coalesce(p.proconfig, '{}') as proconfig,
              has_function_privilege('service_role', p.oid, 'EXECUTE') as service_execute,
              has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
              has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
              exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                       where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public_execute
         from pg_catalog.pg_proc p
         join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'import_email_tickets'`,
    );
    expect(row).toMatchObject({
      prosecdef: true,
      service_execute: true,
      anon_execute: false,
      authenticated_execute: false,
      public_execute: false,
    });
    expect(row?.proconfig as string[]).toContain('search_path=""');
  });
});

describe("import_email_tickets: inserción", () => {
  beforeEach(() => emptyTickets());

  it("AT-02 el pool entra como 50 tickets pending con su evento created", async () => {
    const batch = poolBatch();

    const rows = await importAsSystem(batch);

    expect(rows.map((row) => row.external_id)).toEqual(
      batch.map((mail) => mail.external_id),
    );
    expect(rows.every((row) => row.created && row.ticket_id)).toBe(true);
    const tickets = query(
      `select source, external_id, from_name, from_email, subject, body,
              received_at, created_by, classification_status
         from public.tickets order by external_id`,
    );
    expect(tickets).toHaveLength(50);
    const byId = new Map(batch.map((mail) => [mail.external_id, mail]));
    for (const ticket of tickets) {
      const mail = byId.get(String(ticket.external_id));
      expect(ticket).toMatchObject({
        source: "email",
        created_by: null,
        classification_status: "pending",
        from_name: mail?.from_name,
        from_email: mail?.from_email,
        subject: mail?.subject,
        body: mail?.body,
      });
      expect(new Date(String(ticket.received_at)).getTime()).toBe(
        new Date(String(mail?.received_at)).getTime(),
      );
    }
    const events = query(
      `select ticket_id, type, actor_id, from_status, to_status, details
         from public.ticket_events`,
    );
    expect(events).toHaveLength(50);
    expect(new Set(events.map((event) => event.ticket_id)).size).toBe(50);
    for (const event of events) {
      expect(event).toMatchObject({
        type: "created",
        actor_id: null,
        from_status: null,
        to_status: null,
        details: null,
      });
    }
  });

  it("AT-02 un lote vacío no devuelve filas ni inserta nada", async () => {
    expect(await importAsSystem([])).toEqual([]);
    expect(countRows("tickets")).toBe(0);
    expect(countRows("ticket_events")).toBe(0);
  });

  it("AT-32 anon, un responsable y un administrador no pueden ejecutarla", async () => {
    const clients = [
      anonClient(),
      await clientFor("lucia.ferrer@nomadia.example"),
      await clientFor("admin@nomadia.example"),
    ];
    for (const client of clients) {
      const { error } = await importEmails(client, poolBatch());
      expect(error?.code).toBe("42501");
    }
    expect(countRows("tickets")).toBe(0);
    expect(secretClient()).toBeDefined();
  });
});
