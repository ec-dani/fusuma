import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoardView } from "../../../../src/components/board/board-view";
import { TicketCardView } from "../../../../src/components/board/ticket-card";
import type {
  BoardColumn,
  TicketCard,
} from "../../../../src/server/tickets/read/types";

const CARD: TicketCard = {
  id: "11111111-1111-4111-8111-111111111111",
  subject: "Reserva duplicada",
  fromName: "Ana Ruiz",
  receivedAt: "2026-01-15T12:00:00Z",
  categoryCode: "reservas",
  status: "new",
  reassignedUnseen: false,
};

const column = (
  status: BoardColumn["status"],
  tickets: TicketCard[] = [],
): BoardColumn => ({
  status,
  tickets,
});

const board = (columns: BoardColumn[]) =>
  renderToStaticMarkup(createElement(BoardView, { columns }));
const card = (value: TicketCard) =>
  renderToStaticMarkup(createElement(TicketCardView, { card: value }));

describe("BoardView", () => {
  it("AT-19 el tablero tiene cuatro columnas en el orden de BOARD_COLUMNS con su etiqueta y recuento", () => {
    const html = board([
      column("new", [
        CARD,
        { ...CARD, id: "22222222-2222-4222-8222-222222222222" },
      ]),
      column("in_progress"),
      column("waiting_customer"),
      column("resolved"),
    ]);

    const headings = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(
      (m) => m[1],
    );
    expect(headings).toEqual([
      "Nuevo (2)",
      "En curso (0)",
      "Esperando al cliente (0)",
      "Resuelto (0)",
    ]);
  });

  it("AT-19 el orden de las columnas es el de BOARD_COLUMNS aunque lleguen desordenadas", () => {
    const html = board([
      column("resolved"),
      column("new"),
      column("waiting_customer"),
      column("in_progress"),
    ]);

    const headings = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(
      (m) => m[1],
    );
    expect(headings.map((h) => h?.split(" (")[0])).toEqual([
      "Nuevo",
      "En curso",
      "Esperando al cliente",
      "Resuelto",
    ]);
  });

  it("AT-19 una columna vacía muestra Sin tickets", () => {
    const html = board([
      column("new"),
      column("in_progress", [CARD]),
      column("waiting_customer"),
      column("resolved"),
    ]);

    expect((html.match(/Sin tickets/g) ?? []).length).toBe(3);
  });

  it("AT-19 una tarjeta sin estado no se pinta", () => {
    const html = board([column("new", [{ ...CARD, status: null }])]);

    expect(html).not.toContain("Reserva duplicada");
  });
});

describe("TicketCardView", () => {
  it("AT-22 la tarjeta muestra asunto, remitente y fecha de Madrid y enlaza al detalle", () => {
    const html = card(CARD);

    expect(html).toContain("Reserva duplicada");
    expect(html).toContain("Ana Ruiz");
    expect(html).toContain("15/01/2026 13:00");
    expect(html).toContain(`href="/tickets/${CARD.id}"`);
  });

  it("AT-22 un asunto o nombre con script o & sale escapado", () => {
    const html = card({
      ...CARD,
      subject: "<script>alert(1)</script> & más",
      fromName: "<img src=x onerror=1>",
    });

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; más");
    expect(html).toContain("&lt;img src=x onerror=1&gt;");
  });

  it("AT-18 la marca Reasignado aparece solo con reassignedUnseen", () => {
    expect(card({ ...CARD, reassignedUnseen: true })).toContain("Reasignado");
    expect(card(CARD)).not.toContain("Reasignado");
  });
});

describe("BoardView con acciones de tarjeta", () => {
  it("AT-19 el HTML del servidor sigue llevando el contenido de las tarjetas y la ranura de acciones va dentro de cada tarjeta", () => {
    const html = renderToStaticMarkup(
      createElement(BoardView, {
        columns: [column("new", [CARD])],
        renderCardActions: (value: TicketCard) =>
          createElement("button", { type: "button" }, `Acción ${value.id}`),
      }),
    );

    expect(html).toContain("Reserva duplicada");
    expect(html).toContain("Ana Ruiz");
    expect(html).toContain(`Acción ${CARD.id}`);
    expect(html).toMatch(
      /<li>[\s\S]*Reserva duplicada[\s\S]*<button[\s\S]*<\/li>/,
    );
  });
});
