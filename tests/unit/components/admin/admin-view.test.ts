import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminData } from "../../../../src/app/admin/load-admin";
import { AdminView } from "../../../../src/components/admin/admin-view";

// Enlace «Nuevo ticket» de `/admin` (T6-12, RF-23): lleva al formulario de alta manual.
const DATA: AdminData = {
  filters: {},
  ignored: [],
  unclassifiedConflict: false,
  items: [],
  options: { categories: [], assignees: [] },
  summary: {
    rows: [],
    unclassified: 0,
    totalsByStatus: {
      new: 0,
      in_progress: 0,
      waiting_customer: 0,
      resolved: 0,
    },
    total: 0,
  },
};

const render = () =>
  renderToStaticMarkup(createElement(AdminView, { data: DATA }));

describe("AdminView · enlace Nuevo ticket", () => {
  it("AT-12 muestra un enlace «Nuevo ticket» a /admin/tickets/new", () => {
    expect(render()).toMatch(
      /<a[^>]*href="\/admin\/tickets\/new"[^>]*>Nuevo ticket<\/a>/,
    );
  });

  it("AT-12 el enlace es un ancla nativa, alcanzable con teclado y con foco visible", () => {
    const html = render();

    expect(html).not.toMatch(/tabindex="-/i);
    expect(html).toMatch(/<a[^>]*focus-visible:outline[^>]*>Nuevo ticket<\/a>/);
  });

  it("AT-12 el enlace va antes de la lista de tickets y solo hay uno", () => {
    const html = render();

    expect(html.match(/Nuevo ticket/g)).toHaveLength(1);
    expect(html.indexOf("Nuevo ticket")).toBeLessThan(
      html.indexOf('aria-label="Lista de tickets"'),
    );
  });
});

describe("AdminView rediseñada", () => {
  const withSummary = (unclassified: number) =>
    renderToStaticMarkup(
      createElement(AdminView, {
        data: {
          ...DATA,
          summary: {
            rows: [],
            unclassified,
            totalsByStatus: {
              new: 2,
              in_progress: 4,
              waiting_customer: 0,
              resolved: 1,
            },
            total: 7 + unclassified,
          },
        },
      }),
    );

  /** Pares término → valor de la lista de KPI. */
  const kpis = (html: string) =>
    Object.fromEntries(
      [
        ...html.matchAll(/<dt[^>]*>([^<]*)<\/dt>\s*<dd[^>]*>([^<]*)<\/dd>/g),
      ].map((m) => [m[1], m[2]]),
    );

  it("TP-26 Nuevo ticket es el botón principal de la cabecera de la página", () => {
    expect(render()).toMatch(
      /<a[^>]*href="\/admin\/tickets\/new"[^>]*class="[^"]*\bbg-accent\b[^"]*"[^>]*>Nuevo ticket<\/a>/,
    );
  });

  it("TP-26 las tarjetas KPI muestran el total clasificado, cada estado y Sin clasificar", () => {
    expect(kpis(withSummary(3))).toEqual({
      "Total clasificados": "7",
      Nuevo: "2",
      "En curso": "4",
      "Esperando al cliente": "0",
      Resuelto: "1",
      "Sin clasificar": "3",
    });
  });

  it("TP-26 Sin clasificar se destaca solo si hay alguno", () => {
    const kpi = (html: string) =>
      /<div[^>]*class="([^"]*)"[^>]*><dt[^>]*>Sin clasificar<\/dt>/.exec(
        html,
      )?.[1] ?? "";
    expect(kpi(withSummary(3))).toContain("bg-warning-soft");
    expect(kpi(withSummary(0))).not.toContain("bg-warning-soft");
  });
});
