import { describe, expect, it } from "vitest";
import { BOARD_COLUMNS } from "@/domain/board";
import { CLASSIFICATION_STATUSES } from "@/domain/enums";
import { TICKET_STATUS_LABELS } from "@/domain/labels";

describe("Columnas del tablero (RF-17)", () => {
  it("TP-11 las columnas van en el orden Nuevo, En curso, Esperando al cliente y Resuelto", () => {
    expect(BOARD_COLUMNS).toEqual([
      "new",
      "in_progress",
      "waiting_customer",
      "resolved",
    ]);
    expect(BOARD_COLUMNS.map((status) => TICKET_STATUS_LABELS[status])).toEqual(
      ["Nuevo", "En curso", "Esperando al cliente", "Resuelto"],
    );
  });

  it("TP-11 «Sin clasificar» no es una columna (RN-06)", () => {
    for (const status of CLASSIFICATION_STATUSES) {
      expect(BOARD_COLUMNS).not.toContain(status);
    }
  });
});
