import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { UserRole } from "../../../src/domain/enums";
import type { TicketDetail } from "../../../src/server/tickets/read/types";

// El envoltorio de cliente importa la Server Action: aquí solo interesa cuándo se pinta.
vi.mock("@/components/retry-classification", () => ({
  RetryClassification: () => createElement("p", null, "reintento de prueba"),
}));

const base: Pick<TicketDetail, "id" | "classificationStatus" | "unclassified"> =
  {
    id: "11111111-1111-4111-8111-111111111111",
    classificationStatus: "failed",
    unclassified: true,
  };

async function render(
  role: UserRole,
  overrides: Partial<typeof base> = {},
): Promise<string> {
  const { StatusActions } = await import("@/components/ticket-status-actions");
  return renderToStaticMarkup(
    createElement(StatusActions, {
      ticket: { ...base, ...overrides } as TicketDetail,
      role,
    }),
  );
}

describe("StatusActions", () => {
  it("AT-10 StatusActions pinta el reintento solo al administrador en un ticket sin clasificar", async () => {
    expect(await render("admin")).toContain("reintento de prueba");
    expect(
      await render("admin", { classificationStatus: "pending" }),
    ).toContain("reintento de prueba");
    expect(await render("owner")).toBe("");
    expect(
      await render("admin", {
        classificationStatus: "classified",
        unclassified: false,
      }),
    ).toBe("");
  });
});
