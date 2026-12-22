import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Clientes de Supabase de servidor (T2-11, CA-1): el de usuario con la clave publicable y las
// cookies de la petición; el de sistema con la clave secreta, sin sesión y `server-only`.
const SUPABASE = {
  url: "http://127.0.0.1:54321",
  publishableKey: "sb_publishable_test123",
  secretKey: "sb_secret_test123",
};

const createServerClient = vi.fn(() => ({ kind: "user-client" }));
const createClient = vi.fn(() => ({ kind: "system-client" }));
const cookieStore = {
  getAll: vi.fn(() => [{ name: "sb-auth", value: "token" }]),
  set: vi.fn(),
};

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doMock("server-only", () => ({}));
  vi.doMock("@supabase/ssr", () => ({ createServerClient }));
  vi.doMock("@supabase/supabase-js", () => ({ createClient }));
  vi.doMock("next/headers", () => ({ cookies: async () => cookieStore }));
  vi.doMock("@/server/config", () => ({
    getConfig: () => ({ supabase: SUPABASE }),
  }));
});

afterEach(() => {
  vi.doUnmock("server-only");
  vi.doUnmock("@supabase/ssr");
  vi.doUnmock("@supabase/supabase-js");
  vi.doUnmock("next/headers");
  vi.doUnmock("@/server/config");
});

type CookieAdapter = {
  getAll: () => unknown;
  setAll: (list: { name: string; value: string; options: object }[]) => void;
};

function adapterOfUserClient(): CookieAdapter {
  const call = createServerClient.mock.calls[0] as unknown as [
    string,
    string,
    { cookies: CookieAdapter },
  ];
  return call[2].cookies;
}

describe("cliente de usuario", () => {
  it("TP-10 usa la URL y la clave publicable de la configuración, nunca la secreta", async () => {
    const { createUserClient } = await import("@/server/supabase/user-client");
    await createUserClient();
    const [url, key] = createServerClient.mock.calls[0] as unknown as [
      string,
      string,
    ];
    expect(url).toBe(SUPABASE.url);
    expect(key).toBe(SUPABASE.publishableKey);
    expect(JSON.stringify(createServerClient.mock.calls)).not.toContain(
      SUPABASE.secretKey,
    );
  });

  it("TP-10 lee las cookies de la petición y escribe las que le pide el cliente", async () => {
    const { createUserClient } = await import("@/server/supabase/user-client");
    await createUserClient();
    const adapter = adapterOfUserClient();
    expect(adapter.getAll()).toEqual([{ name: "sb-auth", value: "token" }]);
    adapter.setAll([
      { name: "sb-auth", value: "nuevo", options: { path: "/" } },
    ]);
    expect(cookieStore.set).toHaveBeenCalledWith("sb-auth", "nuevo", {
      path: "/",
    });
  });

  it("TP-10 un setAll que lanza en un Server Component se ignora y el adaptador sigue leyendo y escribiendo", async () => {
    cookieStore.set.mockImplementationOnce(() => {
      throw new Error("Cookies can only be modified in a Server Action");
    });
    const { createUserClient } = await import("@/server/supabase/user-client");
    await createUserClient();
    const adapter = adapterOfUserClient();
    expect(() =>
      adapter.setAll([{ name: "sb-auth", value: "nuevo", options: {} }]),
    ).not.toThrow();
    // El fallo no deja el adaptador roto: sigue leyendo las cookies de la petición...
    expect(adapter.getAll()).toEqual([{ name: "sb-auth", value: "token" }]);
    // ...y una escritura posterior que sí se permite llega al almacén.
    adapter.setAll([
      { name: "sb-auth", value: "otro", options: { path: "/" } },
    ]);
    expect(cookieStore.set).toHaveBeenLastCalledWith("sb-auth", "otro", {
      path: "/",
    });
  });
});

describe("cliente de sistema", () => {
  it("TP-10 usa la clave secreta, sin guardar sesión ni refrescarla", async () => {
    const { createSystemClient } =
      await import("@/server/supabase/system-client");
    createSystemClient();
    const [url, key, options] = createClient.mock.calls[0] as unknown as [
      string,
      string,
      { auth: Record<string, unknown> },
    ];
    expect(url).toBe(SUPABASE.url);
    expect(key).toBe(SUPABASE.secretKey);
    expect(options.auth).toEqual({
      persistSession: false,
      autoRefreshToken: false,
    });
  });

  it("TP-10 los dos módulos importan server-only (se lee el fuente, no se carga)", () => {
    for (const file of ["system-client.ts", "user-client.ts"]) {
      const source = readFileSync(
        join(process.cwd(), "src", "server", "supabase", file),
        "utf8",
      );
      expect(source, file).toMatch(/^import "server-only";$/m);
    }
  });

  it("TP-10 el cliente de usuario no menciona la clave secreta", () => {
    const source = readFileSync(
      join(process.cwd(), "src", "server", "supabase", "user-client.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/secretKey|SECRET/);
  });
});
