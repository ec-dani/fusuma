import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SummaryTable } from "../../../../src/components/admin/summary-table";
import type { SummaryTable as Summary } from "../../../../src/server/tickets/read/types";

const TABLE: Summary = {
  rows: [
    {
      assignee: { id: "u-1", name: "Lucía <Ferrer>" },
      byStatus: { new: 2, in_progress: 0, waiting_customer: 0, resolved: 1 },
      total: 3,
    },
    {
      assignee: { id: "u-2", name: "Marc Oliver" },
      byStatus: { new: 0, in_progress: 4, waiting_customer: 0, resolved: 0 },
      total: 4,
    },
  ],
  unclassified: 3,
  totalsByStatus: { new: 2, in_progress: 4, waiting_customer: 0, resolved: 1 },
  total: 10,
};

const render = (table: Summary = TABLE) =>
  renderToStaticMarkup(createElement(SummaryTable, { table }));

/** Celdas de la fila cuyo encabezado de fila es `label`. */
function rowCells(html: string, label: string): string[] {
  const row = html
    .match(/<tr>.*?<\/tr>/g)
    ?.find((candidate) => candidate.includes(`scope="row">${label}</th>`));
  expect(row, label).toBeDefined();
  return [...(row ?? "").matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(
    (m) => m[1] ?? "",
  );
}

describe("SummaryTable", () => {
  it("AT-25 la tabla tiene caption y cabeceras de columna y de fila", () => {
    const html = render();

    expect(html).toMatch(/<caption>[^<]+<\/caption>/);
    const header = html.match(/<thead>.*?<\/thead>/)?.[0] ?? "";
    expect(
      [...header.matchAll(/<th scope="col">(.*?)<\/th>/g)].map((m) => m[1]),
    ).toEqual([
      "Responsable",
      "Nuevo",
      "En curso",
      "Esperando al cliente",
      "Resuelto",
      "Total",
    ]);
    expect(html).toContain('<th scope="row">Marc Oliver</th>');
  });

  it("AT-25 hay una fila por responsable, con ceros y el nombre escapado", () => {
    const html = render();

    expect(html).toContain('<th scope="row">Lucía &lt;Ferrer&gt;</th>');
    expect(rowCells(html, "Lucía &lt;Ferrer&gt;")).toEqual([
      "2",
      "0",
      "0",
      "1",
      "3",
    ]);
    expect(rowCells(html, "Marc Oliver")).toEqual(["0", "4", "0", "0", "4"]);
  });

  it("AT-25 la fila de totales suma por estado y la fila Sin clasificar lleva su número", () => {
    const html = render();

    expect(rowCells(html, "Total")).toEqual(["2", "4", "0", "1", "7"]);
    expect(rowCells(html, "Sin clasificar")).toEqual(["—", "—", "—", "—", "3"]);
  });

  it("AT-25 sin responsables pinta igualmente los totales y la fila Sin clasificar", () => {
    const html = render({
      rows: [],
      unclassified: 0,
      totalsByStatus: {
        new: 0,
        in_progress: 0,
        waiting_customer: 0,
        resolved: 0,
      },
      total: 0,
    });

    expect(rowCells(html, "Total")).toEqual(["0", "0", "0", "0", "0"]);
    expect(rowCells(html, "Sin clasificar")).toEqual(["—", "—", "—", "—", "0"]);
  });
});

describe("SummaryTable rediseñada", () => {
  it("TP-26 la tabla va en un contenedor con desplazamiento horizontal, ancho mínimo y responsable fijo a la izquierda", () => {
    const html = render();
    expect(html).toMatch(/^<div[^>]*class="[^"]*\boverflow-x-auto\b/);
    const table = (
      /<table[^>]*class="([^"]*)"/.exec(html)?.[1] ?? ""
    ).replaceAll("&amp;", "&");
    expect(table).toContain("min-w-[600px]");
    expect(table).toContain("[&_tbody_th]:sticky");
    expect(table).toContain("[&_tbody_th]:left-0");
    expect(table).toContain("[&_td]:tabular-nums");
    expect(table).toContain("[&_td]:text-right");
  });
});
