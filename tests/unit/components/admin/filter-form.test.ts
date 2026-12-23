import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FilterForm } from "../../../../src/components/admin/filter-form";
import type {
  FilterOptions,
  TicketFilters,
} from "../../../../src/server/tickets/read/types";

const LUCIA = "00000000-0000-4000-8000-000000000001";
const MARC = "00000000-0000-4000-8000-000000000002";

const OPTIONS: FilterOptions = {
  categories: [
    { code: "reservas", name: "Reservas y modificaciones" },
    { code: "facturacion", name: "Facturación y pagos" },
  ],
  assignees: [
    { id: LUCIA, name: "Lucía Ferrer" },
    { id: MARC, name: "Marc <Oliver>" },
  ],
};

function render(filters: TicketFilters = {}): string {
  return renderToStaticMarkup(
    createElement(FilterForm, { options: OPTIONS, filters }),
  );
}

describe("FilterForm", () => {
  it("AT-24 es un form GET a /admin con selectores y casillas con su label", () => {
    const html = render();

    expect(html).toMatch(
      /<form[^>]*method="get"[^>]*action="\/admin"|<form[^>]*action="\/admin"[^>]*method="get"/,
    );
    for (const [name, label] of [
      ["status", "Estado"],
      ["category", "Categoría"],
      ["assignee", "Responsable"],
    ]) {
      const id = html.match(
        new RegExp(
          `<select[^>]*id="([^"]+)"[^>]*name="${name}"|<select[^>]*name="${name}"[^>]*id="([^"]+)"`,
        ),
      );
      expect(id, name).not.toBeNull();
      const selectId = id?.[1] ?? id?.[2];
      expect(html).toContain(`for="${selectId}">${label}</label>`);
    }
    for (const [name, label] of [
      ["unclassified", "Sin clasificar"],
      ["lowConfidence", "Baja confianza"],
    ]) {
      const tag = html
        .match(/<input[^>]*>/g)
        ?.find((candidate) => candidate.includes(`name="${name}"`));
      expect(tag, name).toBeDefined();
      expect(tag).toContain('type="checkbox"');
      expect(tag).toContain('value="on"');
      const boxId = tag?.match(/id="([^"]+)"/)?.[1];
      expect(html).toContain(`for="${boxId}">${label}</label>`);
    }
  });

  it("AT-24 cada selector ofrece «Todos» y las opciones de getFilterOptions, con el nombre escapado", () => {
    const html = render();

    expect((html.match(/<option value="">Todos<\/option>/g) ?? []).length).toBe(
      3,
    );
    expect(html).toContain('value="new">Nuevo</option>');
    expect(html).toContain(
      'value="reservas">Reservas y modificaciones</option>',
    );
    expect(html).toContain(`value="${MARC}">Marc &lt;Oliver&gt;</option>`);
  });

  it("AT-24 refleja los filtros activos", () => {
    const html = render({
      status: "in_progress",
      categoryCode: "facturacion",
      assigneeId: LUCIA,
      unclassified: true,
      lowConfidence: true,
    });

    expect(html).toMatch(/value="in_progress" selected=""/);
    expect(html).toMatch(/value="facturacion" selected=""/);
    expect(html).toMatch(new RegExp(`value="${LUCIA}" selected=""`));
    expect((html.match(/checked=""/g) ?? []).length).toBe(2);
  });

  it("AT-24 sin filtros no hay nada seleccionado ni marcado", () => {
    const html = render();

    expect(html).not.toContain("selected");
    expect(html).not.toContain("checked");
  });

  it("AT-24 tiene el botón «Filtrar» y el enlace «Limpiar» a /admin", () => {
    const html = render({ status: "new" });

    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Filtrar<\/button>/);
    expect(html).toMatch(/<a[^>]*href="\/admin"[^>]*>Limpiar<\/a>/);
  });
});

describe("FilterForm rediseñado", () => {
  it("TP-26 los filtros forman una rejilla responsive con selectores de 40 px y casillas cómodas", () => {
    const html = render();
    expect(html).toMatch(
      /<form[^>]*class="[^"]*\bgrid-cols-1\b[^"]*\bsm:grid-cols-2\b[^"]*\blg:grid-cols-6\b/,
    );
    for (const tag of html.match(/<select[^>]*>/g) ?? [])
      expect(tag).toContain("h-10");
    expect(html.match(/<select/g)).toHaveLength(3);
    expect(
      html.match(
        /<label[^>]*class="[^"]*\bmin-h-10\b[^"]*"[^>]*for="filter-(unclassified|low-confidence)"/g,
      ),
    ).toHaveLength(2);
  });
});
