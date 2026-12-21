import { describe, expect, it } from "vitest";
import { anonClient, clientFor } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";
import { applyArgs } from "./helpers";

describe("EXECUTE de las funciones de sistema", () => {
  it("AT-32 apply: un usuario autenticado y anon reciben 42501", async () => {
    const { ticket } = await createTicket("pending");
    const args = applyArgs(ticket.id);

    for (const [name, client] of [
      ["anon", anonClient()],
      ["lucia", await clientFor("lucia.ferrer@nomadia.example")],
      ["admin", await clientFor("admin@nomadia.example")],
    ] as const) {
      const result = await client.rpc("apply_ticket_classification", args);
      expect(result.error?.code, name).toBe("42501");
    }
  });
});

describe("EXECUTE solo para service_role", () => {
  it("AT-32 solo service_role ejecuta las funciones de sistema", async () => {
    const signatures = [
      "public.apply_ticket_classification(uuid, text, numeric, text, text, text, integer)",
      "public.record_classification_failure(uuid, text, integer)",
    ];
    for (const signature of signatures) {
      const [row] = query(
        `select has_function_privilege('service_role', '${signature}', 'EXECUTE') as service_role,
                has_function_privilege('authenticated', '${signature}', 'EXECUTE') as authenticated,
                has_function_privilege('anon', '${signature}', 'EXECUTE') as anon,
                exists (select 1 from pg_catalog.pg_proc p
                         cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                        where p.oid = '${signature}'::regprocedure and a.grantee = 0
                          and a.privilege_type = 'EXECUTE') as public_execute`,
      );
      expect(row, signature).toEqual({
        service_role: true,
        authenticated: false,
        anon: false,
        public_execute: false,
      });
    }

    const { ticket } = await createTicket("pending");
    for (const [name, client] of [
      ["anon", anonClient()],
      ["lucia", await clientFor("lucia.ferrer@nomadia.example")],
    ] as const) {
      const result = await client.rpc("record_classification_failure", {
        p_ticket_id: ticket.id,
        p_error_code: "timeout",
        p_attempts: 1,
      });
      expect(result.error?.code, name).toBe("42501");
    }
  });
});
