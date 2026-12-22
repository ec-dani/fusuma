import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Página `/tickets/[id]` (T6-06, CA-5): carga el detalle con el cliente de usuario; un id inválido,
// ausente o invisible por RLS es el mismo 404; cualquier otro fallo llega a error.tsx.
const getCurrentUser = vi.fn();
const getTicketDetail = vi.fn();
const notFound = vi.fn(() => {
  throw new Error("NOT_FOUND");
});
const redirect = vi.fn((to: string) => {
  throw new Error(`REDIRECT:${to}`);
});
const client = { tag: "user-client" };

class FakeReadError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("next/navigation", () => ({ notFound, redirect }));
  vi.doMock("@/server/supabase/current-user", () => ({ getCurrentUser }));
  vi.doMock("@/server/supabase/user-client", () => ({
    createUserClient: async () => client,
  }));
  vi.doMock("@/server/config", () => ({
    getConfig: () => ({ classifier: { lowConfidenceThreshold: 0.7 } }),
  }));
  vi.doMock("@/server/tickets/read", () => ({
    getTicketDetail,
    ReadError: FakeReadError,
  }));
  vi.doMock("@/components/ticket-detail-view", () => ({
    TicketDetailView: () => null,
  }));
  getCurrentUser.mockResolvedValue({
    userId: "u",
    fullName: "N",
    role: "owner",
  });
});

afterEach(() => {
  for (const name of [
    "server-only",
    "next/navigation",
    "@/server/supabase/current-user",
    "@/server/supabase/user-client",
    "@/server/config",
    "@/server/tickets/read",
    "@/components/ticket-detail-view",
  ])
    vi.doUnmock(name);
});

async function visit(id = "abc") {
  const { default: Page } = await import("@/app/tickets/[id]/page");
  return Page({ params: Promise.resolve({ id }) });
}

describe("página /tickets/[id]", () => {
  it("AT-22 pasa al detalle el rol, el umbral y los datos leídos con el cliente de usuario", async () => {
    const view = { ticket: { id: "abc" }, events: [] };
    getTicketDetail.mockResolvedValue(view);

    const element = (await visit()) as { props: Record<string, unknown> };

    expect(getTicketDetail).toHaveBeenCalledWith(client, "abc", 0.7);
    expect(element.props).toMatchObject({ view, role: "owner" });
  });

  it("AT-22 un ticket ausente o invisible (null) es un 404", async () => {
    getTicketDetail.mockResolvedValue(null);
    await expect(visit()).rejects.toThrow("NOT_FOUND");
    expect(notFound).toHaveBeenCalledTimes(1);
  });

  it("AT-22 un id que no es UUID (invalid_input) es el mismo 404", async () => {
    getTicketDetail.mockRejectedValue(new FakeReadError("invalid_input"));
    await expect(visit("no-uuid")).rejects.toThrow("NOT_FOUND");
  });

  it("AT-22 otro fallo de lectura no es un 404: llega a error.tsx", async () => {
    getTicketDetail.mockRejectedValue(new FakeReadError("read_failed"));
    await expect(visit()).rejects.toThrow("read_failed");
    expect(notFound).not.toHaveBeenCalled();
  });

  it("AT-22 sin sesión válida redirige a /login", async () => {
    getCurrentUser.mockResolvedValue(null);
    await expect(visit()).rejects.toThrow("REDIRECT:/login");
    expect(getTicketDetail).not.toHaveBeenCalled();
  });
});
