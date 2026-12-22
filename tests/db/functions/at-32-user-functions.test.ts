import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { anonClient, secretClient } from "../harness/clients";
import { createTicket } from "../harness/factory";
import { query } from "../harness/sql";
import { readEvents, readTicket } from "./helpers";
import { as, moveTicket } from "./user-helpers";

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
  {
    signature: "public.mark_ticket_seen(uuid)",
    name: "mark_ticket_seen",
    args: (ticketId: string) => ({ p_ticket_id: ticketId }),
  },
  {
    signature:
      "public.correct_ticket_category(uuid, text, public.resolved_correction_action)",
    name: "correct_ticket_category",
    args: (ticketId: string) => ({
      p_ticket_id: ticketId,
      p_category: "facturacion",
      p_resolved_action: null,
    }),
  },
  {
    signature: "public.create_manual_ticket(text, text, text, text)",
    name: "create_manual_ticket",
    args: () => ({
      p_from_name: "Ana",
      p_from_email: "ana@example.com",
      p_subject: "Asunto",
      p_body: "Cuerpo",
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

describe("move_ticket: errores", () => {
  it("AT-32 move_ticket: un ticket ajeno o inexistente da ticket_not_found, uno sin clasificar ticket_not_classified, un estado o un id nulos invalid_input y la clave secreta sin usuario forbidden", async () => {
    const marcs = (await createTicket("reassigned")).ticket;
    const pending = (await createTicket("pending")).ticket;

    const foreign = await moveTicket("lucia", marcs.id, "in_progress");
    expect(foreign.error).toMatchObject({
      code: "P0001",
      message: "ticket_not_found",
    });
    const missing = await moveTicket("lucia", randomUUID(), "in_progress");
    expect(missing.error).toMatchObject({
      code: "P0001",
      message: "ticket_not_found",
    });
    // Un responsable no ve un ticket sin clasificar: mismo error.
    const hidden = await moveTicket("lucia", pending.id, "in_progress");
    expect(hidden.error?.message).toBe("ticket_not_found");

    const unclassified = await moveTicket("admin", pending.id, "in_progress");
    expect(unclassified.error).toMatchObject({
      code: "P0001",
      message: "ticket_not_classified",
    });

    const noStatus = await moveTicket("marc", marcs.id, null as never);
    expect(noStatus.error?.message).toBe("invalid_input");
    const noId = await moveTicket("marc", null as never, "in_progress");
    expect(noId.error?.message).toBe("invalid_input");

    const noUser = await secretClient().rpc("move_ticket", {
      p_ticket_id: marcs.id,
      p_status: "in_progress",
    });
    expect(noUser.error).toMatchObject({
      code: "P0001",
      message: "forbidden",
    });

    expect((await readTicket(marcs.id)).status).toBe("new");
    expect(await readEvents(marcs.id, "status_changed")).toHaveLength(0);
    expect((await readTicket(pending.id)).classification_status).toBe(
      "pending",
    );
  });
});

describe("create_manual_ticket: permisos", () => {
  it("AT-32 create_manual_ticket: un responsable recibe forbidden aunque los datos sean inválidos, la clave secreta sin usuario también y anon recibe 42501", async () => {
    const lucia = await as("lucia");
    const valid = {
      p_from_name: "Ana",
      p_from_email: "ana@example.com",
      p_subject: "Asunto",
      p_body: "Cuerpo",
    };
    const count = async () =>
      (
        await secretClient()
          .from("tickets")
          .select("id", { count: "exact", head: true })
          .eq("source", "manual_entry")
      ).count;
    const before = await count();

    for (const args of [valid, { ...valid, p_from_email: "mal" }]) {
      const result = await lucia.rpc("create_manual_ticket", args);
      expect(result.error).toMatchObject({
        code: "P0001",
        message: "forbidden",
      });
    }
    const noUser = await secretClient().rpc("create_manual_ticket", valid);
    expect(noUser.error).toMatchObject({ code: "P0001", message: "forbidden" });
    const anon = await anonClient().rpc("create_manual_ticket", valid);
    expect(anon.error?.code).toBe("42501");

    expect(await count()).toBe(before);
  });
});
