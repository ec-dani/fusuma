import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  TicketDetail,
  TicketDetailView as DetailData,
} from "@/server/tickets/read/types";

// Vista del detalle (T6-06, RF-09, RF-19, RF-36, RF-40, SEC-11): todo el contenido del correo es
// texto escapado; la marca de visto solo se monta para el responsable con la marca puesta.
beforeEach(() => {
  vi.resetModules();
  vi.doMock("@/server/actions/correct-category", () => ({
    correctTicketCategory: vi.fn(),
  }));
  vi.doMock("@/server/actions/move-ticket", () => ({
    markTicketSeen: vi.fn(),
    moveTicket: vi.fn(),
  }));
  vi.doMock("@/server/actions/ingest", () => ({
    retryClassification: vi.fn(),
  }));
  vi.doMock("next/navigation", () => ({
    useRouter: () => ({ refresh: vi.fn() }),
  }));
});

afterEach(() => {
  vi.doUnmock("@/server/actions/correct-category");
  vi.doUnmock("@/server/actions/move-ticket");
  vi.doUnmock("@/server/actions/ingest");
  vi.doUnmock("next/navigation");
});

function ticket(overrides: Partial<TicketDetail> = {}): TicketDetail {
  return {
    id: "0b9f6a34-6a53-4a3d-8f43-5c5f6f2f9a11",
    source: "email",
    fromName: "Carmen Soto",
    fromEmail: "carmen.soto@example.com",
    subject: "Cambio de fechas de mi reserva",
    body: "Hola,\nquiero cambiar las fechas.\n\nGracias",
    receivedAt: "2026-01-15T12:00:00.000Z",
    classificationStatus: "classified",
    classificationSource: "llm",
    categoryCode: "reservas",
    status: "in_progress",
    assignee: { id: "l", name: "Lucía Ferrer" },
    modelCategoryCode: "reservas",
    modelConfidence: 0.92,
    modelReason: "Pide modificar una reserva existente.",
    modelId: "m",
    promptVersion: "v1",
    classifiedAt: "2026-01-15T12:01:00.000Z",
    reviewedBy: null,
    reviewedAt: null,
    reassignedUnseen: false,
    lowConfidence: false,
    unclassified: false,
    ...overrides,
  };
}

async function render(
  role: "admin" | "owner",
  overrides: Partial<TicketDetail> = {},
): Promise<string> {
  const { TicketDetailView } = await import("@/components/ticket-detail-view");
  const view: DetailData = { ticket: ticket(overrides), events: [] };
  return renderToStaticMarkup(createElement(TicketDetailView, { view, role }));
}

describe("TicketDetailView", () => {
  it("AT-22 el detalle muestra remitente, asunto, cuerpo, fecha, estado y responsable", async () => {
    const html = await render("owner");

    expect(html).toContain("Carmen Soto");
    expect(html).toContain("carmen.soto@example.com");
    expect(html).toMatch(/<h1[^>]*>Cambio de fechas de mi reserva<\/h1>/);
    expect(html).toContain("quiero cambiar las fechas.");
    expect(html).toContain("15/01/2026 13:00");
    expect(html).toContain("En curso");
    expect(html).toContain("Lucía Ferrer");
    expect(html).toContain("Reservas y modificaciones");
  });

  it("AT-22 la categoría del modelo solo aparece si difiere de la vigente", async () => {
    expect(await render("owner")).not.toContain("Categoría del modelo");

    const corrected = await render("owner", {
      categoryCode: "facturacion",
      modelCategoryCode: "reservas",
    });
    expect(corrected).toContain("Categoría del modelo");
    expect(corrected).toContain("Facturación y pagos");
    expect(corrected).toContain("Reservas y modificaciones");
  });

  it("AT-22 confianza, motivo y origen aparecen en un ticket del modelo y no en uno de asignación manual", async () => {
    const llm = await render("owner");
    expect(llm).toContain("0,92");
    expect(llm).toContain("Pide modificar una reserva existente.");
    expect(llm).toContain("Modelo");

    const manual = await render("owner", {
      classificationSource: "manual_assignment",
      modelCategoryCode: null,
      modelConfidence: null,
      modelReason: null,
    });
    expect(manual).toContain("Asignación manual");
    expect(manual).not.toContain("Confianza");
    expect(manual).not.toContain("Motivo");
  });

  it("AT-22 un ticket sin clasificar muestra su estado de clasificación y las marcas", async () => {
    const pending = await render("admin", {
      classificationStatus: "pending",
      classificationSource: null,
      categoryCode: null,
      status: null,
      assignee: null,
      modelCategoryCode: null,
      modelConfidence: null,
      modelReason: null,
      unclassified: true,
    });
    expect(pending).toContain("Sin clasificar");
    expect(pending).not.toContain("En curso");

    const low = await render("owner", { lowConfidence: true });
    expect(low).toContain("Baja confianza");
    expect(await render("owner")).not.toContain("Baja confianza");
  });

  it("AT-37 el cuerpo con HTML se muestra como texto escapado, con sus saltos de línea y sin enlaces", async () => {
    const html = await render("owner", {
      subject: "<script>alert(1)</script>",
      fromName: "<b>Ana</b>",
      body: "<img src=x onerror=alert(1)>\n<script>alert(1)</script>\nhttps://malicioso.example/x",
      modelReason: "<img src=x onerror=alert(2)>",
    });

    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("https://malicioso.example/x");
    expect(html).not.toMatch(/<img/);
    expect(html).not.toMatch(/<script/);
    expect(html).not.toContain("<b>Ana");
    expect(html).not.toMatch(/<a[^>]*href="https:\/\/malicioso/);
    expect(html).toMatch(/whitespace-pre-wrap/);
  });

  it("TP-16 MarkSeen solo se monta para el responsable con la marca puesta", async () => {
    const { MarkSeen } = await import("@/components/mark-seen");
    const { TicketDetailView } =
      await import("@/components/ticket-detail-view");

    function mounts(role: "admin" | "owner", reassignedUnseen: boolean) {
      const element = TicketDetailView({
        view: { ticket: ticket({ reassignedUnseen }), events: [] },
        role,
      });
      const found: unknown[] = [];
      const visit = (node: unknown): void => {
        if (Array.isArray(node)) return node.forEach(visit);
        if (typeof node !== "object" || node === null) return;
        const el = node as { type?: unknown; props?: { children?: unknown } };
        if (el.type === MarkSeen) found.push(el);
        visit(el.props?.children);
      };
      visit(element);
      return found.length;
    }

    expect(mounts("owner", true)).toBe(1);
    expect(mounts("owner", false)).toBe(0);
    expect(mounts("admin", true)).toBe(0);
  });

  it("AT-22 el enlace de vuelta depende del rol", async () => {
    const owner = await render("owner");
    expect(owner).toMatch(/<a[^>]*href="\/board"[^>]*>Volver al tablero<\/a>/);
    const admin = await render("admin");
    expect(admin).toMatch(/<a[^>]*href="\/admin"[^>]*>Volver a la lista<\/a>/);
  });
});

describe("TicketDetailView rediseñada", () => {
  it("TP-26 en escritorio hay dos columnas: la principal y un lateral fijo con la clasificación", async () => {
    const html = await render("admin");
    expect(html).toMatch(/<article[^>]*class="[^"]*\blg:grid-cols-3\b/);
    expect(html).toMatch(
      /<aside[^>]*class="[^"]*\blg:col-start-3\b[\s\S]*?class="[^"]*\blg:sticky\b[\s\S]*?Clasificación/,
    );
  });

  it("TP-26 en móvil el orden es cabecera, clasificación, correo e historial", async () => {
    const html = await render("admin");
    const order = ["<h1", "Clasificación", "Correo", "Historial"].map((text) =>
      html.indexOf(text),
    );
    expect(order.every((index) => index > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("TP-26 la confianza lleva una barra decorativa proporcional además del número", async () => {
    const html = await render("owner");
    expect(html).toContain("0,92");
    expect(html).toMatch(
      /<svg[^>]*aria-hidden="true"[^>]*>[\s\S]*?<rect[^>]*width="92"/,
    );
    expect(
      await render("owner", { classificationSource: "manual_assignment" }),
    ).not.toMatch(/<rect[^>]*width="92"/);
  });

  it("TP-26 las marcas y el estado son insignias de texto en la cabecera", async () => {
    const html = await render("admin", { lowConfidence: true });
    expect(html).toMatch(
      /<span[^>]*class="[^"]*bg-warning-soft[^"]*"[^>]*>Baja confianza<\/span>/,
    );
    expect(html).toMatch(
      /<span[^>]*class="[^"]*rounded-full[^"]*"[^>]*>En curso<\/span>/,
    );
    const pending = await render("admin", {
      unclassified: true,
      classificationStatus: "pending",
      status: null,
      categoryCode: null,
    });
    expect(pending).toMatch(
      /<span[^>]*class="[^"]*bg-danger-soft[^"]*"[^>]*>Sin clasificar<\/span>/,
    );
  });

  it("TP-26 el cuerpo del correo es legible y no desborda", async () => {
    expect(await render("owner")).toMatch(
      /class="[^"]*whitespace-pre-wrap[^"]*break-words[^"]*leading-relaxed[^"]*"[^>]*>Hola,/,
    );
  });
});
