import { describe, expect, it } from "vitest";
import { anonClient } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";

// Firma y llamada de cada función de usuario; cada tarea añade la suya (CA-1).
const USER_FUNCTIONS = [
  {
    signature: "public.move_ticket(uuid, public.ticket_status)",
    name: "move_ticket",
    args: (ticketId: string) => ({
      p_ticket_id: ticketId,
      p_status: "in_progress",
    }),
  },
];

describe("EXECUTE de las funciones de usuario", () => {
  it("AT-32 las funciones de usuario las ejecuta authenticated y no public ni anon", () => {
    for (const { signature } of USER_FUNCTIONS) {
      const [row] = query(
        `select has_function_privilege('authenticated', '${signature}', 'EXECUTE') as authenticated,
                has_function_privilege('anon', '${signature}', 'EXECUTE') as anon,
                exists (select 1 from pg_catalog.pg_proc p
                         cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                        where p.oid = '${signature}'::regprocedure and a.grantee = 0
                          and a.privilege_type = 'EXECUTE') as public_execute,
                (select prosecdef from pg_catalog.pg_proc where oid = '${signature}'::regprocedure) as definer,
                (select proconfig from pg_catalog.pg_proc where oid = '${signature}'::regprocedure) as config`,
      );
      expect(row, signature).toMatchObject({
        authenticated: true,
        anon: false,
        public_execute: false,
        definer: true,
      });
      expect(JSON.stringify(row?.config), signature).toContain("search_path");
    }
  });

  it("AT-32 anon recibe 42501 al llamar a las funciones de usuario", async () => {
    const { ticket } = await createTicket("llm");
    for (const { name, args } of USER_FUNCTIONS) {
      const result = await anonClient().rpc(name, args(ticket.id));
      expect(result.error?.code, name).toBe("42501");
    }
  });
});
