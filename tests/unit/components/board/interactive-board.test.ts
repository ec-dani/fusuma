import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { InteractiveBoard } from "../../../../src/components/board/interactive-board";
import type {
  BoardColumn,
  TicketCard,
} from "../../../../src/server/tickets/read/types";

const card = (n: number, status: TicketCard["status"]): TicketCard => ({
  id: `${n}${n}${n}${n}${n}${n}${n}${n}-1111-4111-8111-111111111111`,
  subject: `Reserva número ${n}`,
  fromName: "Ana Ruiz",
  receivedAt: "2026-01-15T12:00:00Z",
  categoryCode: "reservas",
  status,
  reassignedUnseen: false,
});

const columns: BoardColumn[] = [
  { status: "new", tickets: [card(1, "new"), card(2, "new")] },
  { status: "in_progress", tickets: [card(3, "in_progress")] },
  { status: "waiting_customer", tickets: [] },
  { status: "resolved", tickets: [] },
];

describe("InteractiveBoard", () => {
  it("AT-21 el tablero interactivo pinta un «Mover a…» por tarjeta y el contenido de las tarjetas", () => {
    const html = renderToStaticMarkup(
      createElement(InteractiveBoard, { columns, move: vi.fn() }),
    );

    expect(html.match(/Mover a…/g)).toHaveLength(3);
    for (const text of ["Reserva número 1", "Reserva número 2", "Ana Ruiz"]) {
      expect(html).toContain(text);
    }
    // El recuento va en una pastilla dentro del título: se comprueba el texto sin etiquetas.
    const text = html.replace(/<[^>]+>/g, "");
    expect(text).toContain("Nuevo (2)");
    expect(text).toContain("En curso (1)");
    // Sin aviso hasta que haya un rechazo.
    expect(html).not.toContain('role="alert"');
  });
});

describe("InteractiveBoard con arrastre", () => {
  const html = () =>
    renderToStaticMarkup(
      createElement(InteractiveBoard, { columns, move: vi.fn() }),
    );

  it("TP-25 cada tarjeta con estado tiene un asa de arrastre con nombre accesible y cursor de agarre", () => {
    const handles = [
      ...html().matchAll(/<button[^>]*data-drag-handle="[^"]+"[^>]*>/g),
    ].map((m) => m[0]);
    expect(handles).toHaveLength(3);
    for (const handle of handles) {
      expect(handle).toMatch(/aria-label="Arrastrar «Reserva número \d»"/);
      expect(handle).toContain("cursor-grab");
    }
  });

  it("TP-25 el asa es el único elemento con touch-none, para no bloquear el desplazamiento en móvil", () => {
    const page = html();
    const touchNone = [
      ...page.matchAll(/<[a-z]+[^>]*class="[^"]*\btouch-none\b[^"]*"[^>]*>/g),
    ].map((m) => m[0]);
    expect(touchNone).toHaveLength(3);
    for (const tag of touchNone) expect(tag).toContain("data-drag-handle");
  });

  it("TP-25 el arrastre conserva el menú Mover a… y las columnas con su id y título", () => {
    const page = html();
    expect(page.match(/Mover a…/g)).toHaveLength(3);
    for (const status of ["new", "in_progress", "waiting_customer", "resolved"])
      expect(page).toMatch(
        new RegExp(
          `<section[^>]*id="columna-${status}"[^>]*aria-labelledby="column-${status}"`,
        ),
      );
  });
});
