import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Envoltorios `requireUser` y `requireAdmin` (T2-11, CA-2 y CA-4): crean el cliente de usuario con
// las cookies y delegan en el núcleo; el cliente de sistema no se toca.
const userClient = { kind: "user-client" };
const createUserClient = vi.fn(async () => userClient);
const createSystemClient = vi.fn();
const authorizeUser = vi.fn();
const authorizeAdmin = vi.fn();

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("@/server/supabase/user-client", () => ({ createUserClient }));
  vi.doMock("@/server/supabase/system-client", () => ({ createSystemClient }));
  vi.doMock("@/server/supabase/guards", () => ({
    FORBIDDEN: { ok: false, code: "forbidden" },
    authorizeUser,
    authorizeAdmin,
  }));
});

afterEach(() => {
  vi.doUnmock("server-only");
  vi.doUnmock("@/server/supabase/user-client");
  vi.doUnmock("@/server/supabase/system-client");
  vi.doUnmock("@/server/supabase/guards");
});

describe("requireUser y requireAdmin", () => {
  it("TP-10 requireUser sin sesión devuelve forbidden, con el cliente de usuario", async () => {
    authorizeUser.mockResolvedValue({ ok: false, code: "forbidden" });
    const { requireUser } = await import("@/server/supabase/session");
    expect(await requireUser()).toEqual({ ok: false, code: "forbidden" });
    expect(authorizeUser).toHaveBeenCalledWith(userClient);
  });

  it("TP-10 requireUser devuelve la sesión que da el núcleo", async () => {
    const ok = { ok: true, session: { userId: "u1", role: "owner" } };
    authorizeUser.mockResolvedValue(ok);
    const { requireUser } = await import("@/server/supabase/session");
    expect(await requireUser()).toEqual(ok);
  });

  it("TP-10 requireAdmin rechaza al responsable con forbidden", async () => {
    authorizeAdmin.mockResolvedValue({ ok: false, code: "forbidden" });
    const { requireAdmin } = await import("@/server/supabase/session");
    expect(await requireAdmin()).toEqual({ ok: false, code: "forbidden" });
    expect(authorizeAdmin).toHaveBeenCalledWith(userClient);
    expect(authorizeUser).not.toHaveBeenCalled();
  });

  it("TP-10 requireAdmin devuelve éxito para el administrador", async () => {
    const ok = { ok: true, session: { userId: "u2", role: "admin" } };
    authorizeAdmin.mockResolvedValue(ok);
    const { requireAdmin } = await import("@/server/supabase/session");
    expect(await requireAdmin()).toEqual(ok);
  });

  it("TP-10 ninguna guarda crea el cliente de sistema", async () => {
    authorizeUser.mockResolvedValue({ ok: false, code: "forbidden" });
    authorizeAdmin.mockResolvedValue({ ok: false, code: "forbidden" });
    const { requireUser, requireAdmin } =
      await import("@/server/supabase/session");
    await requireUser();
    await requireAdmin();
    expect(createSystemClient).not.toHaveBeenCalled();
  });

  it("TP-10 si el cliente de usuario no se puede crear devuelve forbidden", async () => {
    createUserClient.mockRejectedValueOnce(new Error("cookies"));
    const { requireUser } = await import("@/server/supabase/session");
    expect(await requireUser()).toEqual({ ok: false, code: "forbidden" });
  });
});
