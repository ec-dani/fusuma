import { describe, expect, it } from "vitest";
import { createTicket, type TicketKind } from "../harness/factory";
import { query } from "../harness/sql";

type Case = {
  kind: TicketKind;
  invalid: Record<string, unknown>;
  valid: Record<string, unknown>;
};

// Una fila válida (en el límite) y otra que incumple solo ese CHECK, por cada CHECK de tickets.
const CASES: Record<string, Case> = {
  tickets_from_name_length: {
    kind: "pending",
    invalid: { from_name: "" },
    valid: { from_name: "n".repeat(120) },
  },
  tickets_from_email_format: {
    kind: "pending",
    invalid: { from_email: "sin-arroba" },
    valid: { from_email: "a@b.co" },
  },
  tickets_subject_length: {
    kind: "pending",
    invalid: { subject: "" },
    valid: { subject: "s".repeat(200) },
  },
  tickets_body_length: {
    kind: "pending",
    invalid: { body: "" },
    valid: { body: "b".repeat(10000) },
  },
  tickets_model_reason_length: {
    kind: "llm",
    invalid: { model_reason: "" },
    valid: { model_reason: "r".repeat(500) },
  },
  tickets_last_classification_error_length: {
    kind: "failed",
    invalid: { last_classification_error: "e".repeat(501) },
    valid: { last_classification_error: "e".repeat(500) },
  },
  tickets_classification_attempts_nonneg: {
    kind: "pending",
    invalid: { classification_attempts: -1 },
    valid: { classification_attempts: 0 },
  },
  tickets_email_external_id: {
    kind: "pending",
    invalid: { external_id: null },
    valid: { external_id: "id-valido" },
  },
  tickets_manual_entry_created_by: {
    kind: "pending",
    invalid: { source: "manual_entry", external_id: null, created_by: null },
    valid: { source: "manual_entry", external_id: null, created_by: "ADMIN" },
  },
  tickets_classified_complete: {
    kind: "pending",
    invalid: { classification_status: "classified" },
    valid: {},
  },
  tickets_unclassified_empty: {
    kind: "pending",
    invalid: { category_code: "reservas" },
    valid: {},
  },
  tickets_llm_complete: { kind: "llm", invalid: { model_id: null }, valid: {} },
  tickets_manual_assignment_no_model: {
    kind: "manual",
    invalid: { model_confidence: 0.5 },
    valid: {},
  },
  tickets_confidence_range: {
    kind: "llm",
    invalid: { model_confidence: 1.5 },
    valid: { model_confidence: 1 },
  },
  tickets_review_pair: {
    kind: "pending",
    invalid: { reviewed_by: "ADMIN" },
    valid: {},
  },
};

describe("CHECK de tickets con la clave secreta", () => {
  it("AT-41 cada CHECK de tickets tiene su fila válida e inválida", async () => {
    // La lista sale del catálogo: un CHECK nuevo sin caso aquí hace fallar la prueba.
    const catalog = query(
      `select c.conname from pg_catalog.pg_constraint c
         join pg_catalog.pg_class t on t.oid = c.conrelid
        where t.relname = 'tickets' and t.relnamespace = 'public'::regnamespace and c.contype = 'c'`,
    )
      .map((row) => String(row.conname))
      .sort();
    expect(Object.keys(CASES).sort()).toEqual(catalog);
    expect(catalog).toHaveLength(15);

    const admin = String(
      query("select id from public.profiles where role = 'admin'")[0]?.id,
    );
    const resolve = (fields: Record<string, unknown>) =>
      Object.fromEntries(
        Object.entries(fields).map(([key, value]) => [
          key,
          value === "ADMIN" ? admin : value,
        ]),
      );

    for (const [name, check] of Object.entries(CASES)) {
      const valid = await createTicket(check.kind, resolve(check.valid));
      expect(valid.ticket.id, name).toBeDefined();

      const rejection = await createTicket(
        check.kind,
        resolve(check.invalid),
      ).then(
        () => null,
        (error: unknown) => error as Error & { code?: string },
      );
      expect(rejection, name).not.toBeNull();
      expect(rejection?.message, name).toMatch(new RegExp(name));
      expect(rejection?.code, name).toBe("23514");
    }
  });
});
