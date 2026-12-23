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

/** Texto de cada `<h2>` sin etiquetas: el recuento va en una pastilla dentro del título. */
const headingTexts = (html: string) =>
  [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
    (m[1] ?? "").replace(/<[^>]+>/g, ""),
  );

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

    const headings = headingTexts(html);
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

    const headings = headingTexts(html);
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

describe("BoardView rediseñado", () => {
  const full = () =>
    board([
      column("new", [CARD]),
      column("in_progress"),
      column("waiting_customer"),
      column("resolved"),
    ]);

  it("TP-26 en móvil las columnas forman un carril con scroll-snap; en tablet dos columnas y en xl cuatro", () => {
    const html = full();
    expect(html).toMatch(/class="[^"]*\bsnap-x\b[^"]*\bsnap-mandatory\b/);
    expect(html).toMatch(
      /class="[^"]*\bmd:grid-cols-2\b[^"]*\bxl:grid-cols-4\b/,
    );
    expect(html).toMatch(/<section[^>]*class="[^"]*\bsnap-start\b/);
  });

  it("TP-26 un selector de salto rápido en móvil enlaza con cada columna", () => {
    const html = full();
    expect(html).toMatch(/<nav[^>]*aria-label="Ir a columna"/);
    for (const status of ["new", "in_progress", "waiting_customer", "resolved"])
      expect(html).toContain(`href="#columna-${status}"`);
    expect(html).toMatch(/<section[^>]*id="columna-new"/);
  });

  it("TP-26 el recuento de cada columna va en una pastilla con cifras tabulares y un punto de color por estado", () => {
    const html = full();
    expect(html).toMatch(/<h2[^>]*>[\s\S]*tabular-nums[\s\S]*1[\s\S]*<\/h2>/);
    for (const token of [
      "status-new",
      "status-in-progress",
      "status-waiting",
      "status-resolved",
    ])
      expect(html).toContain(`bg-${token}`);
  });

  it("TP-26 el título de cada columna lleva su nombre accesible exacto, «Nuevo (1)», aunque el recuento vaya en una pastilla", () => {
    const html = full();
    expect(html).toMatch(
      /<h2[^>]*id="column-new"[^>]*aria-label="Nuevo \(1\)"/,
    );
    expect(html).toMatch(
      /<h2[^>]*id="column-resolved"[^>]*aria-label="Resuelto \(0\)"/,
    );
  });

  it("TP-26 cada columna es contenedor de posición para que el texto oculto no desborde la página en móvil", () => {
    for (const match of full().matchAll(/<section[^>]*class="([^"]*)"/g))
      expect(match[1]).toMatch(/\brelative\b/);
  });

  it("TP-26 la columna vacía muestra Sin tickets en una caja punteada", () => {
    expect(full()).toMatch(
      /class="[^"]*border-dashed[^"]*"[^>]*>[\s\S]*?Sin tickets/,
    );
  });
});

describe("TicketCardView rediseñada", () => {
  it("TP-26 el asunto se corta a dos líneas sin desbordar y la fecha es un time con cifras tabulares", () => {
    const html = card(CARD);
    expect(html).toMatch(/<a[^>]*class="[^"]*line-clamp-2[^"]*break-words/);
    expect(html).toMatch(
      /<time[^>]*dateTime="2026-01-15T12:00:00Z"[^>]*class="[^"]*tabular-nums/i,
    );
  });

  it("TP-26 Reasignado es una insignia de texto, no solo color", () => {
    const html = card({ ...CARD, reassignedUnseen: true });
    expect(html).toMatch(
      /<mark[^>]*class="[^"]*rounded[^"]*"[^>]*>Reasignado<\/mark>/,
    );
  });
});
