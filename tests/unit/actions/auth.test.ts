import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LOGIN_ERROR_MESSAGE } from "@/domain/auth";

// Acciones de inicio y cierre de sesión (T2-13, CA-6 a CA-8): el mismo mensaje ante cualquier
// fallo, destino por rol leído de `profiles` y cierre de sesión efectivo (SEC-14, SEC-19).
const GENERIC = { error: LOGIN_ERROR_MESSAGE };

const redirect = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});

function form(email: unknown, password: unknown): FormData {
  const data = new FormData();
  if (email !== undefined) data.set("email", email as string | Blob);
  if (password !== undefined) data.set("password", password as string | Blob);
  return data;
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("next/navigation", () => ({ redirect }));
});

afterEach(() => {
  vi.doUnmock("server-only");
  vi.doUnmock("next/navigation");
  vi.doUnmock("@/server/supabase/user-client");
  vi.doUnmock("@/server/config");
  vi.doUnmock("next/headers");
  vi.unstubAllGlobals();
});

function fakeUserClient(options: {
  signIn?: () => Promise<unknown>;
  profile?: () => Promise<unknown>;
}) {
  const signInWithPassword = vi.fn(
    options.signIn ??
      (async () => ({ data: { user: { id: "u1" } }, error: null })),
  );
  const signOut = vi.fn(async () => ({ error: null }));
  const eq = vi.fn();
  const maybeSingle = vi.fn(
    options.profile ?? (async () => ({ data: { role: "owner" }, error: null })),
  );
  eq.mockReturnValue({ maybeSingle });
  const from = vi.fn(() => ({ select: () => ({ eq }) }));
  const client = { auth: { signInWithPassword, signOut }, from };
  const createUserClient = vi.fn(async () => client);
  vi.doMock("@/server/supabase/user-client", () => ({ createUserClient }));
  return { signInWithPassword, signOut, eq, from, createUserClient };
}

describe("signIn: mensaje genérico", () => {
  it("TP-18 una entrada inválida devuelve el mismo estado y no llama a Supabase", async () => {
    const f = fakeUserClient({});
    const { signIn } = await import("@/server/actions/auth");
    const invalid: Array<[unknown, unknown]> = [
      ["no-es-un-correo", "clave"],
      ["", "clave"],
      [undefined, "clave"],
      ["a@example.com", ""],
      ["a@example.com", undefined],
      [`${"a".repeat(250)}@example.com`, "clave"],
      ["a@example.com", "x".repeat(129)],
      [new File(["x"], "x.txt"), "clave"],
      ["a@example.com", new File(["x"], "x.txt")],
    ];
    for (const [email, password] of invalid) {
      expect(await signIn(null, form(email, password))).toEqual(GENERIC);
    }
    expect(f.signInWithPassword).not.toHaveBeenCalled();
  });

  it("TP-18 usuario inexistente y contraseña incorrecta devuelven exactamente lo mismo", async () => {
    const noExiste = fakeUserClient({
      signIn: async () => ({
        data: { user: null },
        error: {
          message: "Invalid login credentials",
          code: "invalid_credentials",
        },
      }),
    });
    const { signIn } = await import("@/server/actions/auth");
    const a = await signIn(null, form("nadie@example.com", "clave"));
    expect(noExiste.from).not.toHaveBeenCalled();

    vi.resetModules();
    vi.doMock("server-only", () => ({}));
    vi.doMock("next/navigation", () => ({ redirect }));
    fakeUserClient({
      signIn: async () => ({
        data: { user: null },
        error: { message: "Wrong password", code: "wrong_password" },
      }),
    });
    const again = await import("@/server/actions/auth");
    const b = await again.signIn(null, form("lucia@example.com", "mal"));
    expect(a).toEqual(GENERIC);
    expect(b).toEqual(a);
  });

  it("TP-18 un error de Supabase con usuario presente devuelve el mensaje genérico sin consultar profiles", async () => {
    const f = fakeUserClient({
      signIn: async () => ({
        data: { user: { id: "u1" } },
        error: { message: "boom" },
      }),
    });
    const { signIn } = await import("@/server/actions/auth");
    expect(await signIn(null, form("a@example.com", "clave"))).toEqual(GENERIC);
    expect(f.from).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("TP-18 si Supabase lanza una excepción devuelve el mismo estado", async () => {
    fakeUserClient({
      signIn: async () => {
        throw new Error("red caída");
      },
    });
    const { signIn } = await import("@/server/actions/auth");
    expect(await signIn(null, form("a@example.com", "clave"))).toEqual(GENERIC);
  });
});

describe("signIn: destino por rol", () => {
  it("TP-18 el administrador va a /admin con el rol leído de profiles por data.user.id", async () => {
    const f = fakeUserClient({
      signIn: async () => ({ data: { user: { id: "admin-1" } }, error: null }),
      profile: async () => ({ data: { role: "admin" }, error: null }),
    });
    const { signIn } = await import("@/server/actions/auth");
    await expect(
      signIn(null, form("admin@example.com", "clave")),
    ).rejects.toThrow("NEXT_REDIRECT:/admin");
    expect(f.from).toHaveBeenCalledWith("profiles");
    expect(f.eq).toHaveBeenCalledWith("id", "admin-1");
  });

  it("TP-18 el responsable va a /board", async () => {
    fakeUserClient({});
    const { signIn } = await import("@/server/actions/auth");
    await expect(
      signIn(null, form("lucia@example.com", "clave")),
    ).rejects.toThrow("NEXT_REDIRECT:/board");
  });

  it("TP-18 si el perfil no se puede leer o el rol no es válido cierra la sesión y devuelve el mensaje genérico", async () => {
    const casos = [
      async () => ({ data: null, error: null }),
      async () => ({ data: { role: "superuser" }, error: null }),
      async () => ({ data: { role: "admin" }, error: { message: "boom" } }),
      async () => {
        throw new Error("timeout");
      },
    ];
    for (const profile of casos) {
      vi.resetModules();
      vi.doMock("server-only", () => ({}));
      vi.doMock("next/navigation", () => ({ redirect }));
      const f = fakeUserClient({ profile });
      const { signIn } = await import("@/server/actions/auth");
      expect(await signIn(null, form("a@example.com", "clave"))).toEqual(
        GENERIC,
      );
      expect(f.signOut).toHaveBeenCalledTimes(1);
      expect(redirect).not.toHaveBeenCalled();
    }
  });
});

describe("signOut", () => {
  const SESSION_COOKIE = "sb-127-auth-token";

  function installRealClient(fetchImpl: (url: string) => Promise<Response>) {
    const jar = new Map<string, string>();
    jar.set(
      SESSION_COOKIE,
      JSON.stringify({
        access_token: "token-de-prueba",
        refresh_token: "refresco-de-prueba",
        token_type: "bearer",
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: {
          id: "u1",
          aud: "authenticated",
          app_metadata: {},
          user_metadata: {},
        },
      }),
    );
    const store = {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      set: (name: string, value: string, options?: { maxAge?: number }) => {
        if (value === "" || options?.maxAge === 0) jar.delete(name);
        else jar.set(name, value);
      },
    };
    const fetchMock = vi.fn(fetchImpl);
    vi.stubGlobal("fetch", fetchMock);
    vi.doMock("next/headers", () => ({ cookies: async () => store }));
    vi.doMock("@/server/config", () => ({
      getConfig: () => ({
        supabase: {
          url: "http://127.0.0.1:54321",
          publishableKey: "sb_publishable_valor-de-prueba",
          secretKey: "sb_secret_valor-de-prueba",
        },
      }),
    }));
    return { jar, fetchMock };
  }

  it("TP-18 invalida la sesión con alcance global, borra las cookies y redirige a /login", async () => {
    const { jar, fetchMock } = installRealClient(
      async () => new Response(null, { status: 204 }),
    );
    const { signOut } = await import("@/server/actions/auth");
    await expect(signOut()).rejects.toThrow("NEXT_REDIRECT:/login");
    expect([...jar.keys()].filter((k) => k.startsWith("sb-"))).toEqual([]);
    const urls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(
      urls.some(
        (u) => u.includes("/auth/v1/logout") && u.includes("scope=global"),
      ),
    ).toBe(true);
  });

  it("TP-18 si la llamada a Supabase falla redirige igualmente a /login", async () => {
    installRealClient(async () => {
      throw new Error("red caída");
    });
    const { signOut } = await import("@/server/actions/auth");
    await expect(signOut()).rejects.toThrow("NEXT_REDIRECT:/login");
  });
});
