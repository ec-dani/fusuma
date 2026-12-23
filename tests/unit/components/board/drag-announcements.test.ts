import { describe, expect, it } from "vitest";

import {
  DRAG_INSTRUCTIONS,
  dragAnnouncements,
} from "../../../../src/components/board/drag-announcements";

// Anuncios del arrastre para lectores de pantalla, en español (CHG-016, TP-25, RNF-11, RNF-12).
const active = {
  id: "t1",
  data: { current: { subject: "Reserva duplicada", status: "new" } },
};
const over = (id: string | null) => (id === null ? null : { id });
type Args = Parameters<typeof dragAnnouncements.onDragOver>[0];
const args = (to: string | null) =>
  ({ active, over: over(to) }) as unknown as Args;

describe("dragAnnouncements", () => {
  it("TP-25 anuncia en español el inicio, el paso por una columna, el destino y la cancelación", () => {
    expect(dragAnnouncements.onDragStart(args(null))).toBe(
      "Arrastrando «Reserva duplicada» desde Nuevo.",
    );
    expect(dragAnnouncements.onDragOver(args("in_progress"))).toBe(
      "«Reserva duplicada» sobre la columna En curso.",
    );
    expect(dragAnnouncements.onDragOver(args(null))).toBe(
      "«Reserva duplicada» fuera de las columnas.",
    );
    expect(dragAnnouncements.onDragEnd(args("resolved"))).toBe(
      "«Reserva duplicada» soltado en Resuelto.",
    );
    expect(dragAnnouncements.onDragEnd(args(null))).toBe(
      "«Reserva duplicada» no se ha movido.",
    );
    expect(dragAnnouncements.onDragCancel(args(null))).toBe(
      "Arrastre cancelado. «Reserva duplicada» sigue en Nuevo.",
    );
  });

  it("TP-25 las instrucciones del asa están en español y recuerdan el menú Mover a…", () => {
    expect(DRAG_INSTRUCTIONS.draggable).toContain("Espacio");
    expect(DRAG_INSTRUCTIONS.draggable).toContain("Mover a…");
  });
});
