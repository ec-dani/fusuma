import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TicketTable } from "../../../../src/components/admin/ticket-table";
import type { TicketListItem } from "../../../../src/server/tickets/read/types";

const CLASSIFIED: TicketListItem = {
  id: "11111111-1111-4111-8111-111111111111",
  subject: "Reserva <b>duplicada</b>",
  fromName: "Ana Ruiz",
  fromEmail: "ana@example.com",
  receivedAt: "2026-01-15T12:00:00Z",
  categoryCode: "reservas",
  status: "in_progress",
  assignee: { id: "u-1", name: "Lucía Ferrer" },
  classificationStatus: "classified",
  unclassified: false,
  lowConfidence: false,
  reassignedUnseen: false,
};

const UNCLASSIFIED: TicketListItem = {
  ...CLASSIFIED,
  id: "22222222-2222-4222-8222-222222222222",
  subject: "Sin etiqueta",
  categoryCode: null,
  status: null,
  assignee: null,
  classificationStatus: "failed",
  unclassified: true,
};

const render = (items: TicketListItem[]) =>
  renderToStaticMarkup(createElement(TicketTable, { items }));

const cells = (html: string, id: string): string[] => {
  const row = html
    .match(/<tr>(?:(?!<\/tr>).)*?<\/tr>/g)
    ?.find((r) => r.includes(id));
  expect(row, id).toBeDefined();
  return [...(row ?? "").matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/g)].map(
    (m) => m[1] ?? "",
  );
};

describe("TicketTable", () => {
  it("AT-23 la tabla tiene las cabeceras de RF-20 con scope col", () => {
    const html = render([CLASSIFIED]);
    const header = html.match(/<thead>.*?<\/thead>/)?.[0] ?? "";

    expect(
      [...header.matchAll(/<th scope="col">(.*?)<\/th>/g)].map((m) => m[1]),
    ).toEqual([
      "Asunto",
      "Remitente",
      "Fecha",
      "Categoría",
      "Estado",
      "Responsable",
    ]);
  });

  it("AT-23 el asunto enlaza al ticket, escapado, y la fila muestra remitente, categoría, estado y responsable", () => {
    const html = render([CLASSIFIED]);
    const row = cells(html, CLASSIFIED.id);

    expect(row[0]).toContain(`href="/tickets/${CLASSIFIED.id}"`);
    expect(row[0]).toContain("Reserva &lt;b&gt;duplicada&lt;/b&gt;");
    expect(row[1]).toContain("Ana Ruiz");
    expect(row[3]).toBe("Reservas y modificaciones");
    expect(row[4]).toBe("En curso");
    expect(row[5]).toBe("Lucía Ferrer");
  });

  it("AT-23 la fecha sale en Europe/Madrid", () => {
    expect(cells(render([CLASSIFIED]), CLASSIFIED.id)[2]).toBe(
      "15/01/2026 13:00",
    );
  });

  it("AT-23 un ticket sin clasificar muestra la marca y — en categoría, estado y responsable", () => {
    const row = cells(render([UNCLASSIFIED]), UNCLASSIFIED.id);

    expect(row[0]).toContain("Sin clasificar");
    expect(row.slice(3)).toEqual(["—", "—", "—"]);
  });

  it("AT-23 las marcas Sin clasificar y Baja confianza salen con texto y solo cuando corresponden", () => {
    const low = { ...CLASSIFIED, lowConfidence: true };

    expect(cells(render([low]), low.id)[0]).toContain("Baja confianza");
    expect(cells(render([CLASSIFIED]), CLASSIFIED.id)[0]).not.toContain(
      "Baja confianza",
    );
    expect(cells(render([CLASSIFIED]), CLASSIFIED.id)[0]).not.toContain(
      "Sin clasificar",
    );
  });

  it("AT-23 sin filas muestra el mensaje de lista vacía", () => {
    const html = render([]);

    expect(html).toContain("No hay tickets con estos filtros");
    expect(html).not.toContain("<tbody>");
  });
});

describe("TicketTable rediseñada", () => {
  it("TP-26 en escritorio se ve la tabla y en móvil una lista de tarjetas con los mismos datos", () => {
    const low = { ...CLASSIFIED, lowConfidence: true };
    const html = render([low, UNCLASSIFIED]);
    expect(html).toMatch(
      /<div[^>]*class="[^"]*\bhidden\b[^"]*\bmd:block\b[^"]*"[^>]*><table/,
    );

    const list =
      /<ul[^>]*class="[^"]*\bmd:hidden\b[^"]*"[^>]*>([\s\S]*?)<\/ul>/.exec(
        html,
      )?.[1] ?? "";
    const cards = list.match(/<li[\s\S]*?<\/li>/g) ?? [];
    expect(cards).toHaveLength(2);
    const [first, second] = cards as [string, string];
    expect(first).toContain(`href="/tickets/${CLASSIFIED.id}"`);
    expect(first).toContain("Reserva &lt;b&gt;duplicada&lt;/b&gt;");
    for (const text of [
      "Baja confianza",
      "Ana Ruiz",
      "15/01/2026 13:00",
      "Reservas y modificaciones",
      "En curso",
      "Lucía Ferrer",
    ])
      expect(first).toContain(text);
    expect(second).toContain("Sin clasificar");
    expect(second).not.toContain("Baja confianza");
  });

  it("TP-26 las marcas son insignias de texto y el asunto no desborda", () => {
    const html = render([{ ...CLASSIFIED, lowConfidence: true }, UNCLASSIFIED]);
    expect(html).toMatch(
      /<mark[^>]*class="[^"]*bg-warning-soft[^"]*"[^>]*>Baja confianza<\/mark>/,
    );
    expect(html).toMatch(
      /<mark[^>]*class="[^"]*rounded[^"]*"[^>]*>Sin clasificar<\/mark>/,
    );
    expect(html).toMatch(
      /<a[^>]*href="\/tickets\/[^"]+"[^>]*class="[^"]*break-words/,
    );
  });

  it("TP-26 la lista vacía ofrece un enlace para limpiar los filtros", () => {
    expect(render([])).toMatch(
      /<a[^>]*href="\/admin"[^>]*>Limpiar filtros<\/a>/,
    );
  });
});
