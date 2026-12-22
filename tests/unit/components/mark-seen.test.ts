import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Marca de visto al montar (T6-06, RF-36, IR-07, CA-6): el componente solo existe en el cliente y su
// efecto llama a `markTicketSeen`; el render del servidor nunca escribe. La acción se inyecta.
const markTicketSeen = vi.fn();
const refresh = vi.fn();

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("@/server/actions/move-ticket", () => ({
    markTicketSeen,
    moveTicket: vi.fn(),
  }));
  vi.doMock("next/navigation", () => ({
    useRouter: () => ({ refresh }),
  }));
});

afterEach(() => {
  vi.doUnmock("@/server/actions/move-ticket");
  vi.doUnmock("next/navigation");
});

async function load() {
  return import("@/components/mark-seen");
}

describe("MarkSeen", () => {
  it("TP-16 runMarkSeen(action, refresh, ticketId) llama a la acción inyectada y refresca solo si devuelve true", async () => {
    const { runMarkSeen } = await load();

    const removed = vi.fn().mockResolvedValue({ ok: true, data: true });
    await runMarkSeen(removed, refresh, "t1");
    expect(removed).toHaveBeenCalledWith({ ticketId: "t1" });
    expect(refresh).toHaveBeenCalledTimes(1);

    refresh.mockClear();
    const nothing = vi.fn().mockResolvedValue({ ok: true, data: false });
    await runMarkSeen(nothing, refresh, "t1");
    expect(refresh).not.toHaveBeenCalled();
  });

  it("TP-16 un fallo de la acción no refresca ni lanza", async () => {
    const { runMarkSeen } = await load();

    const failure = vi.fn().mockResolvedValue({
      ok: false,
      error: "ticket_not_found",
      message: "No se encontró el ticket.",
    });
    await expect(runMarkSeen(failure, refresh, "t1")).resolves.toBeUndefined();

    const thrown = vi.fn().mockRejectedValue(new Error("red caída"));
    await expect(runMarkSeen(thrown, refresh, "t1")).resolves.toBeUndefined();

    expect(refresh).not.toHaveBeenCalled();
  });

  it("TP-16 MarkSeen no pinta nada y el render del servidor no llama a ninguna acción", async () => {
    const { MarkSeen } = await load();

    const html = renderToStaticMarkup(
      createElement(MarkSeen, { ticketId: "t1" }),
    );

    expect(html).toBe("");
    expect(markTicketSeen).not.toHaveBeenCalled();
  });
});
