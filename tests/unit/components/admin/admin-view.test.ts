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
