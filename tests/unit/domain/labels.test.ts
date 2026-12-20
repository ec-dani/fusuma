import { describe, expect, expectTypeOf, it } from "vitest";
import {
  CLASSIFICATION_SOURCES,
  CLASSIFICATION_STATUSES,
  RESOLVED_CORRECTION_ACTIONS,
  TICKET_EVENT_TYPES,
  TICKET_SOURCES,
  TICKET_STATUSES,
  USER_ROLES,
  type ClassificationStatus,
  type TicketStatus,
} from "@/domain/enums";
import {
  CLASSIFICATION_SOURCE_LABELS,
  CLASSIFICATION_STATUS_LABELS,
  RESOLVED_CORRECTION_ACTION_LABELS,
  TICKET_EVENT_TYPE_LABELS,
  TICKET_SOURCE_LABELS,
  TICKET_STATUS_LABELS,
  USER_ROLE_LABELS,
} from "@/domain/labels";

// Etiquetas de DATA_MODEL §2; DA-4 y DA-5 de la especificación de T3-01.
describe("Etiquetas en español (DATA_MODEL §2, RNF-12)", () => {
  it("TP-11 roles", () => {
    expect(USER_ROLE_LABELS).toEqual({
      admin: "Administrador",
      owner: "Responsable",
    });
  });

  it("TP-11 orígenes del ticket", () => {
    expect(TICKET_SOURCE_LABELS).toEqual({
      email: "Correo importado",
      manual_entry: "Alta manual",
    });
  });

  it("TP-11 estado de clasificación: pending y failed son «Sin clasificar», classified no tiene etiqueta", () => {
    expect(CLASSIFICATION_STATUS_LABELS).toEqual({
      pending: "Sin clasificar",
      classified: null,
      failed: "Sin clasificar",
    });
    expectTypeOf(CLASSIFICATION_STATUS_LABELS).toEqualTypeOf<
      Readonly<Record<ClassificationStatus, string | null>>
    >();
  });

  it("TP-11 origen de la clasificación", () => {
    expect(CLASSIFICATION_SOURCE_LABELS).toEqual({
      llm: "Modelo",
      manual_assignment: "Asignación manual",
    });
  });

  it("TP-11 estados de trabajo", () => {
    expect(TICKET_STATUS_LABELS).toEqual({
      new: "Nuevo",
      in_progress: "En curso",
      waiting_customer: "Esperando al cliente",
      resolved: "Resuelto",
    });
    expectTypeOf(TICKET_STATUS_LABELS).toEqualTypeOf<
      Readonly<Record<TicketStatus, string>>
    >();
  });

  it("TP-11 tipos de evento", () => {
    expect(TICKET_EVENT_TYPE_LABELS).toEqual({
      created: "Creado",
      classified: "Clasificado",
      classification_failed: "Clasificación fallida",
      category_assigned: "Categoría asignada",
      category_corrected: "Categoría corregida",
      classification_confirmed: "Clasificación confirmada",
      status_changed: "Cambio de estado",
    });
  });

  it("TP-11 opciones al corregir un ticket resuelto", () => {
    expect(RESOLVED_CORRECTION_ACTION_LABELS).toEqual({
      keep_resolved: "Mantener en Resuelto",
      reopen_in_progress: "Reabrir en En curso",
      reopen_new: "Reabrir en Nuevo",
    });
  });

  it("TP-11 ningún valor de ningún enumerado queda sin etiqueta", () => {
    const cases: Array<[readonly string[], Record<string, string | null>]> = [
      [USER_ROLES, USER_ROLE_LABELS],
      [TICKET_SOURCES, TICKET_SOURCE_LABELS],
      [CLASSIFICATION_STATUSES, CLASSIFICATION_STATUS_LABELS],
      [CLASSIFICATION_SOURCES, CLASSIFICATION_SOURCE_LABELS],
      [TICKET_STATUSES, TICKET_STATUS_LABELS],
      [TICKET_EVENT_TYPES, TICKET_EVENT_TYPE_LABELS],
      [RESOLVED_CORRECTION_ACTIONS, RESOLVED_CORRECTION_ACTION_LABELS],
    ];

    for (const [values, labels] of cases) {
      expect(Object.keys(labels).sort()).toEqual([...values].sort());
    }
  });
});
