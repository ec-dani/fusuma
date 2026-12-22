import { describe, expect, it } from "vitest";
import { secretClient } from "../harness/clients";
import { query } from "../harness/sql";
import { readEvents, readTicket } from "./helpers";
import { as, userIds } from "./user-helpers";

type Fields = {
  p_from_name: unknown;
  p_from_email: unknown;
  p_subject: unknown;
  p_body: unknown;
};

const VALID: Fields = {
  p_from_name: "Ana Pérez",
  p_from_email: "ana.perez@example.com",
  p_subject: "No puedo acceder a mi cuenta",
  p_body: "Desde ayer no consigo iniciar sesión.",
};

async function create(who: "admin" | "lucia", fields: Partial<Fields> = {}) {
  return (await as(who)).rpc("create_manual_ticket", { ...VALID, ...fields });
}

async function manualCount() {
  const { count } = await secretClient()
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("source", "manual_entry");
  return count;
}

const nowIso = () => String(query("select clock_timestamp() as t")[0]?.t);

describe("create_manual_ticket", () => {
  it("AT-12 el administrador crea un ticket manual pending con created_by, received_at y un evento created", async () => {
    const ids = await userIds();
    const before = nowIso();

    const result = await create("admin", {
      p_from_name: "  Ana Pérez \n",
      p_subject: "\tNo puedo acceder a mi cuenta  ",
      p_from_email: " ana.perez@example.com\t",
      p_body: "\n Desde ayer no consigo iniciar sesión.  \n",
    });

    const after = nowIso();
    expect(result.error).toBeNull();
    const id = result.data as string;
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    const ticket = await readTicket(id);
    expect(ticket).toMatchObject({
      source: "manual_entry",
      external_id: null,
      created_by: ids.admin,
      classification_status: "pending",
      classification_source: null,
      category_code: null,
      assignee_id: null,
      status: null,
      model_category_code: null,
      from_name: "Ana Pérez",
      from_email: VALID.p_from_email,
      subject: "No puedo acceder a mi cuenta",
      body: VALID.p_body,
    });
    const received = new Date(String(ticket.received_at)).getTime();
    expect(received).toBeGreaterThanOrEqual(new Date(before).getTime());
    expect(received).toBeLessThanOrEqual(new Date(after).getTime());
    const events = await readEvents(id);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: "created",
      actor_id: ids.admin,
      details: null,
    });
  });

  it("AT-12 los campos inválidos o nulos dan invalid_input y no crean nada, y los límites exactos se aceptan", async () => {
    const invalid: Array<[string, Partial<Fields>]> = [
      ["nombre vacío", { p_from_name: "" }],
      ["nombre de espacios", { p_from_name: "   " }],
      ["nombre de 121", { p_from_name: "a".repeat(121) }],
      ["email sin formato", { p_from_email: "no-es-un-email" }],
      ["email de 255", { p_from_email: `${"a".repeat(243)}@example.com` }],
      ["asunto vacío", { p_subject: "" }],
      ["asunto de tabuladores", { p_subject: "\t\t" }],
      ["asunto de 201", { p_subject: "a".repeat(201) }],
      ["cuerpo vacío", { p_body: "" }],
      ["cuerpo de saltos de línea", { p_body: "\n\n" }],
      ["cuerpo de 10001", { p_body: "a".repeat(10001) }],
      ["nombre nulo", { p_from_name: null }],
      ["email nulo", { p_from_email: null }],
      ["asunto nulo", { p_subject: null }],
      ["cuerpo nulo", { p_body: null }],
    ];
    const count = await manualCount();
    for (const [label, fields] of invalid) {
      const result = await create("admin", fields);
      expect(result.error, label).toMatchObject({
        code: "P0001",
        message: "invalid_input",
      });
    }
    expect(await manualCount()).toBe(count);

    const email254 = `${"a".repeat(242)}@example.com`;
    expect(email254).toHaveLength(254);
    const limits = await create("admin", {
      p_from_name: "n".repeat(120),
      p_from_email: email254,
      p_subject: "s".repeat(200),
      p_body: "b".repeat(10000),
    });
    expect(limits.error).toBeNull();
    expect(await manualCount()).toBe((count ?? 0) + 1);
  });
});
