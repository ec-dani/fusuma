import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TicketDetail } from "@/server/tickets/read/types";

// Zona de acciones del detalle (T6-06 y T6-08, CA-8, CA-9, DD-9): reúne el hueco de T6-07 y el
// selector de categoría, que solo ve el administrador en un ticket clasificado.
const statusActions = vi.fn(() => null);

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("@/server/actions/correct-category", () => ({
    correctTicketCategory: vi.fn(),
  }));
  vi.doMock("next/navigation", () => ({
    useRouter: () => ({ refresh: vi.fn() }),
  }));
  vi.doMock("@/components/ticket-status-actions", () => ({
    StatusActions: statusActions,
  }));
});

afterEach(() => {
  vi.doUnmock("@/server/actions/correct-category");
  vi.doUnmock("next/navigation");
  vi.doUnmock("@/components/ticket-status-actions");
});

function ticket(overrides: Partial<TicketDetail> = {}): TicketDetail {
  return {
    id: "0b9f6a34-6a53-4a3d-8f43-5c5f6f2f9a11",
    source: "email",
    fromName: "Cliente",
    fromEmail: "cliente@example.com",
    subject: "Asunto",
    body: "Cuerpo",
    receivedAt: "2026-01-15T12:00:00.000Z",
    classificationStatus: "classified",
    classificationSource: "llm",
    categoryCode: "reservas",
    status: "in_progress",
    assignee: { id: "l", name: "Lucía Ferrer" },
    modelCategoryCode: "reservas",
    modelConfidence: 0.92,
    modelReason: "Motivo",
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
  const { TicketActions } = await import("@/components/ticket-actions");
  return renderToStaticMarkup(
    createElement(TicketActions, { ticket: ticket(overrides), role }),
  );
}

describe("TicketActions", () => {
  it("AT-22 TicketActions incluye StatusActions y no pinta nada si StatusActions no pinta nada", async () => {
    expect(await render("owner")).toBe("");
    expect(statusActions).toHaveBeenCalledTimes(1);

    statusActions.mockReturnValueOnce(
      createElement("p", null, "hueco de T6-07") as never,
    );
    expect(await render("owner")).toContain("hueco de T6-07");
  });

  it("AT-15 el administrador ve el selector en un ticket clasificado", async () => {
    const html = await render("admin");
    expect(html).toContain("Corregir categoría");
    expect(html).toContain('id="correct-category"');
  });

  it("AT-15 el responsable no ve el selector", async () => {
    expect(await render("owner")).not.toContain("Corregir categoría");
  });

  it("AT-15 un ticket sin clasificar no tiene selector", async () => {
    for (const status of ["pending", "failed"] as const) {
      const html = await render("admin", {
        classificationStatus: status,
        categoryCode: null,
        status: null,
        unclassified: true,
      });
      expect(html).not.toContain("Corregir categoría");
    }
  });
});

describe("hasTicketActions", () => {
  it("TP-26 hay acciones para el administrador en un ticket clasificado o sin clasificar, y nunca para el responsable", async () => {
    const { hasTicketActions } = await import("@/components/ticket-actions");
    expect(hasTicketActions(ticket(), "admin")).toBe(true);
    expect(
      hasTicketActions(
        ticket({
          unclassified: true,
          classificationStatus: "failed",
          categoryCode: null,
          status: null,
        }),
        "admin",
      ),
    ).toBe(true);
    expect(hasTicketActions(ticket(), "owner")).toBe(false);
  });
});
