import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// getCurrentUser (T6-01, DD-2): sesión validada por `requireUser` y nombre leído de `profiles` con
// el cliente de usuario, nunca con el de sistema. Cualquier fallo es `null`, sin lanzar.
const USER_ID = "7f1d2c3e-0a4b-4c5d-8e6f-1a2b3c4d5e6f";

const requireUser = vi.fn();
const maybeSingle = vi.fn();
const eq = vi.fn(() => ({ maybeSingle }));
const select = vi.fn(() => ({ eq }));
const from = vi.fn(() => ({ select }));
const createUserClient = vi.fn(async () => ({ from }));
const createSystemClient = vi.fn();

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("@/server/supabase/session", () => ({ requireUser }));
  vi.doMock("@/server/supabase/user-client", () => ({ createUserClient }));
  vi.doMock("@/server/supabase/system-client", () => ({ createSystemClient }));
});

afterEach(() => {
  for (const name of [
    "server-only",
    "@/server/supabase/session",
    "@/server/supabase/user-client",
    "@/server/supabase/system-client",
  ])
    vi.doUnmock(name);
});

async function load() {
  return (await import("@/server/supabase/current-user")).getCurrentUser;
}

function signedIn(role: "admin" | "owner" = "owner") {
  requireUser.mockResolvedValue({
    ok: true,
    session: { userId: USER_ID, role },
  });
}

describe("getCurrentUser", () => {
  it("AT-30 getCurrentUser devuelve id, nombre y rol con sesión y perfil válidos", async () => {
    signedIn("admin");
    maybeSingle.mockResolvedValue({
      data: { full_name: "Lucía Admin" },
      error: null,
    });
    const getCurrentUser = await load();

    expect(await getCurrentUser()).toEqual({
      userId: USER_ID,
      fullName: "Lucía Admin",
      role: "admin",
    });
    expect(from).toHaveBeenCalledWith("profiles");
    expect(select).toHaveBeenCalledWith("full_name");
    expect(eq).toHaveBeenCalledWith("id", USER_ID);
  });

  it("AT-30 getCurrentUser devuelve null sin sesión, con error de lectura, sin perfil, con nombre vacío o ante una excepción", async () => {
    const getCurrentUser = await load();

    requireUser.mockResolvedValue({ ok: false, code: "forbidden" });
    expect(await getCurrentUser()).toBeNull();
    expect(createUserClient).not.toHaveBeenCalled();

    signedIn();
    maybeSingle.mockResolvedValue({ data: null, error: { message: "boom" } });
    expect(await getCurrentUser()).toBeNull();

    maybeSingle.mockResolvedValue({ data: null, error: null });
    expect(await getCurrentUser()).toBeNull();

    maybeSingle.mockResolvedValue({ data: { full_name: "" }, error: null });
    expect(await getCurrentUser()).toBeNull();

    maybeSingle.mockResolvedValue({ data: { full_name: 42 }, error: null });
    expect(await getCurrentUser()).toBeNull();

    maybeSingle.mockRejectedValue(new Error("red caída"));
    expect(await getCurrentUser()).toBeNull();

    requireUser.mockRejectedValue(new Error("sin cookies"));
    expect(await getCurrentUser()).toBeNull();
  });

  it("AT-30 getCurrentUser no crea el cliente de sistema", async () => {
    signedIn();
    maybeSingle.mockResolvedValue({
      data: { full_name: "Marc Responsable" },
      error: null,
    });
    const getCurrentUser = await load();

    await getCurrentUser();

    expect(createSystemClient).not.toHaveBeenCalled();
    expect(createUserClient).toHaveBeenCalledTimes(1);
  });
});
