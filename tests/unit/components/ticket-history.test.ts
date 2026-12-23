import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TicketHistory } from "@/components/ticket-history";
import type { TicketEventView } from "@/server/tickets/read/types";

// Historial del detalle (T6-06, RF-40, CA-4, DD-8): orden recibido, actor, fecha en Europe/Madrid y
// los cambios de estado, categoría y responsable.
function event(overrides: Partial<TicketEventView>): TicketEventView {
  return {
    id: 1,
    type: "created",
    actor: null,
    fromStatus: null,
    toStatus: null,
    fromCategoryCode: null,
    toCategoryCode: null,
    fromAssignee: null,
    toAssignee: null,
    details: null,
    createdAt: "2026-01-15T12:00:00.000Z",
    ...overrides,
  };
}

function render(events: TicketEventView[]): string {
  return renderToStaticMarkup(createElement(TicketHistory, { events }));
}

describe("TicketHistory", () => {
  it("AT-22 el historial respeta el orden recibido y muestra tipo, actor y fecha en Europe/Madrid", () => {
    const html = render([
      event({ id: 1, type: "created" }),
      event({
        id: 2,
        type: "status_changed",
        actor: { id: "u1", name: "Lucía Ferrer" },
        createdAt: "2026-07-15T12:00:00.000Z",
      }),
    ]);

    expect(html.indexOf("Creado")).toBeGreaterThan(-1);
    expect(html.indexOf("Creado")).toBeLessThan(
      html.indexOf("Cambio de estado"),
    );
    expect(html).toContain("Lucía Ferrer");
    expect(html).toContain("15/01/2026 13:00");
    expect(html).toContain("15/07/2026 14:00");
    expect(html).toMatch(/<ol[^>]*>/);
    expect((html.match(/<li/g) ?? []).length).toBe(2);
  });

  it("AT-22 un actor nulo se muestra como Sistema", () => {
    expect(render([event({ actor: null })])).toContain("Sistema");
  });

  it("AT-22 los cambios de estado, categoría y responsable se muestran de a", () => {
    const html = render([
      event({
        type: "category_corrected",
        actor: { id: "a", name: "Admin Nomadia" },
        fromStatus: "in_progress",
        toStatus: "new",
        fromCategoryCode: "reservas",
        toCategoryCode: "facturacion",
        fromAssignee: { id: "l", name: "Lucía Ferrer" },
        toAssignee: { id: "m", name: "Marc Oliver" },
      }),
    ]);

    expect(html).toContain("Estado: En curso → Nuevo");
    expect(html).toContain(
      "Categoría: Reservas y modificaciones → Facturación y pagos",
    );
    expect(html).toContain("Responsable: Lucía Ferrer → Marc Oliver");
  });

  it("AT-22 una corrección de un Resuelto muestra la opción elegida", () => {
    const html = render([
      event({
        type: "category_corrected",
        details: { resolved_action: "reopen_new" },
      }),
    ]);
    expect(html).toContain("Reabrir en Nuevo");
  });

  it("AT-37 un nombre o un motivo con HTML se muestra escapado", () => {
    const html = render([
      event({
        actor: { id: "x", name: "<img src=x onerror=alert(1)>" },
        details: { resolved_action: "<script>alert(1)</script>" },
      }),
    ]);
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script");
  });
});

describe("TicketHistory rediseñado", () => {
  it("TP-26 el historial es una línea de tiempo con un punto por evento y fechas tabulares", () => {
    const html = render([
      event({ id: 1 }),
      event({ id: 2, type: "status_changed" }),
    ]);
    expect(html).toMatch(/<ol[^>]*class="[^"]*\bborder-l-2\b/);
    expect(
      html.match(/<span[^>]*aria-hidden="true"[^>]*class="[^"]*rounded-full/g),
    ).toHaveLength(2);
    expect(html).toMatch(/<time[^>]*class="[^"]*tabular-nums/);
  });
});
