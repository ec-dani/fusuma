import { describe, expect, expectTypeOf, it } from "vitest";
import {
  CLASSIFICATION_SOURCES,
  CLASSIFICATION_STATUSES,
  RESOLVED_CORRECTION_ACTIONS,
  TICKET_EVENT_TYPES,
  TICKET_SOURCES,
  TICKET_STATUSES,
  USER_ROLES,
  type ClassificationSource,
  type ClassificationStatus,
  type ResolvedCorrectionAction,
  type TicketEventType,
  type TicketSource,
  type TicketStatus,
  type UserRole,
} from "@/domain/enums";

// Valores literales de DATA_MODEL §2, en su orden.
describe("Enumerados del dominio (DATA_MODEL §2)", () => {
  it("TP-11 user_role tiene admin y owner", () => {
    expect(USER_ROLES).toEqual(["admin", "owner"]);
    expectTypeOf<UserRole>().toEqualTypeOf<"admin" | "owner">();
  });

  it("TP-11 ticket_source tiene email y manual_entry", () => {
    expect(TICKET_SOURCES).toEqual(["email", "manual_entry"]);
    expectTypeOf<TicketSource>().toEqualTypeOf<"email" | "manual_entry">();
  });

  it("TP-11 classification_status tiene pending, classified y failed", () => {
    expect(CLASSIFICATION_STATUSES).toEqual([
      "pending",
      "classified",
      "failed",
    ]);
    expectTypeOf<ClassificationStatus>().toEqualTypeOf<
      "pending" | "classified" | "failed"
    >();
  });

  it("TP-11 classification_source tiene llm y manual_assignment", () => {
    expect(CLASSIFICATION_SOURCES).toEqual(["llm", "manual_assignment"]);
    expectTypeOf<ClassificationSource>().toEqualTypeOf<
      "llm" | "manual_assignment"
    >();
  });

  it("TP-11 ticket_status tiene los cuatro estados de trabajo", () => {
    expect(TICKET_STATUSES).toEqual([
      "new",
      "in_progress",
      "waiting_customer",
      "resolved",
    ]);
    expectTypeOf<TicketStatus>().toEqualTypeOf<
      "new" | "in_progress" | "waiting_customer" | "resolved"
    >();
  });

  it("TP-11 ticket_event_type tiene los siete tipos de evento", () => {
    expect(TICKET_EVENT_TYPES).toEqual([
      "created",
      "classified",
      "classification_failed",
      "category_assigned",
      "category_corrected",
      "classification_confirmed",
      "status_changed",
    ]);
    expectTypeOf<TicketEventType>().toEqualTypeOf<
      | "created"
      | "classified"
      | "classification_failed"
      | "category_assigned"
      | "category_corrected"
      | "classification_confirmed"
      | "status_changed"
    >();
  });

  it("TP-11 resolved_correction_action tiene las tres opciones del modal", () => {
    expect(RESOLVED_CORRECTION_ACTIONS).toEqual([
      "keep_resolved",
      "reopen_in_progress",
      "reopen_new",
    ]);
    expectTypeOf<ResolvedCorrectionAction>().toEqualTypeOf<
      "keep_resolved" | "reopen_in_progress" | "reopen_new"
    >();
  });
});
