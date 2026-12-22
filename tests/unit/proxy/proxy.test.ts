import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Proxy (T2-12, CA-9 a CA-11): refresca la sesión con getClaims y manda a /login sin sesión;
// no decide por rol ni consulta profiles (DP-05).
const ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
  SUPABASE_SECRET_KEY: "sb_secret_test123",
};
const CACHE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0",
  Expires: "0",
  Pragma: "no-cache",
};

type Cookies = {
  getAll: () => Array<{ name: string; value: string }>;
  setAll: (
    list: Array<{
      name: string;
      value: string;
      options?: Record<string, unknown>;
    }>,
    headers: Record<string, string>,
  ) => void;
};

let cookieAdapter: Cookies | undefined;
const getClaims = vi.fn();
const getSession = vi.fn();
const from = vi.fn();
const createServerClient = vi.fn(
  (_url: string, _key: string, options: { cookies: Cookies }) => {
    cookieAdapter = options.cookies;
    return { auth: { getClaims, getSession }, from };
  },
);

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  cookieAdapter = undefined;
  for (const [key, value] of Object.entries(ENV)) vi.stubEnv(key, value);
  vi.doMock("@supabase/ssr", () => ({ createServerClient }));
});

afterEach(() => {
  vi.doUnmock("@supabase/ssr");
  vi.unstubAllEnvs();
});

function request(path: string, cookie?: string): NextRequest {
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: cookie ? { cookie } : {},
  });
}

const withSession = {
  data: { claims: { sub: "u1", role: "authenticated" } },
  error: null,
};

describe("redirección sin sesión", () => {
  it("TP-17 sin sesión a rutas protegidas redirige exactamente a /login del mismo origen, sin parámetros", async () => {
    getClaims.mockResolvedValue({ data: null, error: null });
    const { proxy } = await import("@/proxy");
    for (const path of [
      "/",
      "/board",
      "/admin",
      "/tickets/3f2a?x=1",
      "/algo-nuevo",
    ]) {
      const response = await proxy(request(path));
      expect(response.status, path).toBeGreaterThanOrEqual(300);
      expect(response.status, path).toBeLessThan(400);
      expect(response.headers.get("location"), path).toBe(
        "http://localhost:3000/login",
      );
    }
  });

  it("TP-17 con error de getClaims o si lanza redirige a /login", async () => {
    const { proxy } = await import("@/proxy");
    getClaims.mockResolvedValue({
      data: null,
      error: { message: "jwt expired" },
    });
    expect((await proxy(request("/board"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
    getClaims.mockRejectedValue(new Error("red caída"));
    expect((await proxy(request("/board"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
  });

  it("TP-17 un error de getClaims con claims presentes no cuenta como sesión", async () => {
    getClaims.mockResolvedValue({
      data: { claims: { sub: "u1", role: "authenticated" } },
      error: { message: "jwt malformed" },
    });
    const { proxy } = await import("@/proxy");
    expect((await proxy(request("/admin"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
  });

  it("TP-17 un token con sub pero con role distinto de authenticated no cuenta como sesión", async () => {
    getClaims.mockResolvedValue({
      data: { claims: { sub: "u1", role: "anon" } },
      error: null,
    });
    const { proxy } = await import("@/proxy");
    expect((await proxy(request("/admin"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
  });

  it("TP-17 un sub vacío no cuenta como sesión", async () => {
    getClaims.mockResolvedValue({
      data: { claims: { sub: "", role: "authenticated" } },
      error: null,
    });
    const { proxy } = await import("@/proxy");
    expect((await proxy(request("/admin"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
  });

  it("TP-17 unos claims sin sub no cuentan como sesión", async () => {
    getClaims.mockResolvedValue({
      data: { claims: { role: "authenticated" } },
      error: null,
    });
    const { proxy } = await import("@/proxy");
    expect((await proxy(request("/admin"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
  });

  it("TP-17 /login no redirige aunque no haya sesión, y /login/ y /LOGIN sí", async () => {
    getClaims.mockResolvedValue({ data: null, error: null });
    const { proxy } = await import("@/proxy");
    expect((await proxy(request("/login"))).headers.get("location")).toBeNull();
    expect((await proxy(request("/login/"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
    expect((await proxy(request("/LOGIN"))).headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
  });

  it("TP-17 la redirección conserva las cookies y cabeceras que limpió el cliente", async () => {
    getClaims.mockImplementation(async () => {
      cookieAdapter?.setAll(
        [
          {
            name: "sb-127-auth-token",
            value: "",
            options: { maxAge: 0, path: "/" },
          },
        ],
        CACHE_HEADERS,
      );
      return { data: null, error: { message: "refresh_token_not_found" } };
    });
    const { proxy } = await import("@/proxy");
    const response = await proxy(request("/board", "sb-127-auth-token=viejo"));
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login",
    );
    expect(response.cookies.get("sb-127-auth-token")?.value).toBe("");
    expect(response.headers.get("cache-control")).toBe(
      CACHE_HEADERS["Cache-Control"],
    );
  });
});

describe("con sesión", () => {
  it("TP-17 deja pasar, copia cookies y cabeceras de setAll y no consulta profiles ni getSession", async () => {
    getClaims.mockImplementation(async () => {
      cookieAdapter?.setAll(
        [{ name: "sb-127-auth-token", value: "nuevo", options: { path: "/" } }],
        CACHE_HEADERS,
      );
      return withSession;
    });
    const { proxy } = await import("@/proxy");
    const response = await proxy(request("/board", "sb-127-auth-token=viejo"));
    expect(response.headers.get("location")).toBeNull();
    expect(response.cookies.get("sb-127-auth-token")?.value).toBe("nuevo");
    for (const [name, value] of Object.entries(CACHE_HEADERS)) {
      expect(response.headers.get(name), name).toBe(value);
    }
    expect(from).not.toHaveBeenCalled();
    expect(getSession).not.toHaveBeenCalled();
    expect(getClaims).toHaveBeenCalledTimes(1);
  });

  it("TP-17 usa la URL y la clave publicable, nunca la clave secreta", async () => {
    getClaims.mockResolvedValue(withSession);
    const { proxy } = await import("@/proxy");
    await proxy(request("/board"));
    expect(createServerClient).toHaveBeenCalledWith(
      ENV.NEXT_PUBLIC_SUPABASE_URL,
      ENV.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      expect.anything(),
    );
  });

  it("TP-17 el cliente lee las cookies de la petición", async () => {
    getClaims.mockResolvedValue(withSession);
    const { proxy } = await import("@/proxy");
    await proxy(request("/board", "a=1; b=2"));
    expect(cookieAdapter?.getAll()).toEqual(
      expect.arrayContaining([
        { name: "a", value: "1" },
        { name: "b", value: "2" },
      ]),
    );
  });

  it("TP-17 sin la clave secreta la lectura de configuración lanza", async () => {
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    getClaims.mockResolvedValue(withSession);
    const { proxy } = await import("@/proxy");
    await expect(proxy(request("/board"))).rejects.toThrow();
  });
});

describe("config.matcher", () => {
  async function matches(path: string): Promise<boolean> {
    const { config } = await import("@/proxy");
    expect(config.matcher).toHaveLength(1);
    return new RegExp(`^${config.matcher[0]}$`).test(path);
  }

  it("TP-17 incluye las rutas de la aplicación", async () => {
    for (const path of [
      "/",
      "/login",
      "/board",
      "/admin",
      "/tickets/3f2a-9b",
    ]) {
      expect(await matches(path), path).toBe(true);
    }
  });

  it("TP-17 excluye los estáticos y los ficheros con extensión", async () => {
    for (const path of [
      "/_next/static/chunks/main.js",
      "/_next/image",
      "/favicon.ico",
      "/robots.txt",
      "/imagen.png",
    ]) {
      expect(await matches(path), path).toBe(false);
    }
  });

  it("TP-17 el matcher es una constante literal en el fichero", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const source = readFileSync(join(process.cwd(), "src", "proxy.ts"), "utf8");
    expect(source).toMatch(/export const config = \{\s*matcher: \[\s*"/);
  });
});
