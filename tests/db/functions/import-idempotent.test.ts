import { beforeEach, describe, expect, it } from "vitest";
import { secretClient } from "../harness/clients";
import { query } from "../harness/sql";
import {
  countRows,
  email,
  emptyTickets,
  importAsSystem,
  poolBatch,
} from "./import-helpers";

describe("import_email_tickets: idempotencia", () => {
  beforeEach(() => emptyTickets());

  it("AT-02 importar otra vez el pool no crea tickets ni eventos y no toca lo clasificado", async () => {
    const batch = poolBatch();
    const first = await importAsSystem(batch);
    const client = secretClient();
    const { data: owner } = await client
      .from("categories")
      .select("owner_id")
      .eq("code", "reservas")
      .single();
    const classifiedAt = "2026-02-03T10:00:00+00:00";
    const { error } = await client
      .from("tickets")
      .update({
        classification_status: "classified",
        classification_source: "llm",
        category_code: "reservas",
        assignee_id: owner?.owner_id,
        status: "new",
        model_category_code: "reservas",
        model_confidence: 0.9,
        model_reason: "Motivo de prueba.",
        model_id: "test/modelo",
        prompt_version: "test-v1",
        classified_at: classifiedAt,
      })
      .eq("external_id", "MAIL-001");
    expect(error).toBeNull();
    const eventsBefore = countRows("ticket_events");

    const second = await importAsSystem(batch);

    expect(second).toHaveLength(50);
    expect(second.every((row) => row.created === false)).toBe(true);
    expect(second.map((row) => row.ticket_id)).toEqual(
      first.map((row) => row.ticket_id),
    );
    expect(countRows("tickets")).toBe(50);
    expect(countRows("ticket_events")).toBe(eventsBefore);
    const [row] = query(
      `select classification_status, status, classified_at
         from public.tickets where external_id = 'MAIL-001'`,
    );
    expect(row).toMatchObject({
      classification_status: "classified",
      status: "new",
    });
    expect(new Date(String(row?.classified_at)).getTime()).toBe(
      new Date(classifiedAt).getTime(),
    );
  });

  it("AT-02 un lote con correos nuevos y ya importados solo crea los nuevos", async () => {
    await importAsSystem([email("MAIL-A")]);

    const rows = await importAsSystem([email("MAIL-A"), email("MAIL-B")]);

    expect(rows.map((row) => [row.external_id, row.created])).toEqual([
      ["MAIL-A", false],
      ["MAIL-B", true],
    ]);
    expect(countRows("tickets")).toBe(2);
    expect(countRows("ticket_events")).toBe(2);
  });

  it("AT-02 un external_id repetido en el lote entra una vez con la primera aparición", async () => {
    const rows = await importAsSystem([
      email("MAIL-A", { subject: "Primera aparición" }),
      email("MAIL-B"),
      email("MAIL-A", { subject: "Segunda aparición" }),
    ]);

    expect(rows.map((row) => [row.external_id, row.created])).toEqual([
      ["MAIL-A", true],
      ["MAIL-B", true],
      ["MAIL-A", false],
    ]);
    expect(rows[0]?.ticket_id).toBe(rows[2]?.ticket_id);
    expect(countRows("tickets")).toBe(2);
    expect(countRows("ticket_events")).toBe(2);
    const [ticket] = query(
      "select subject from public.tickets where external_id = 'MAIL-A'",
    );
    expect(ticket?.subject).toBe("Primera aparición");
  });
});
