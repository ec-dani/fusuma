import { describe, expect, it } from "vitest";

import { ConfigError, parseSupabaseConfig } from "@/server/config/schema";

const SENTINEL = "valor-centinela-que-no-debe-salir";

const validEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
  SUPABASE_SECRET_KEY: "sb_secret_test123",
};

function captureConfigError(fn: () => unknown): ConfigError {
  try {
    fn();
  } catch (error) {
    if (error instanceof ConfigError) return error;
    throw error;
  }
  throw new Error("Se esperaba un ConfigError y no se lanzó nada");
}

describe("parseSupabaseConfig", () => {
  it("TP-21 devuelve url, publishableKey y secretKey con un entorno válido", () => {
    expect(parseSupabaseConfig(validEnv)).toEqual({
      url: "http://127.0.0.1:54321",
      publishableKey: "sb_publishable_test123",
      secretKey: "sb_secret_test123",
    });
  });

  it("TP-21 acepta una URL https", () => {
    const config = parseSupabaseConfig({
      ...validEnv,
      NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
    });
    expect(config.url).toBe("https://abc.supabase.co");
  });

  const variables = Object.keys(validEnv) as (keyof typeof validEnv)[];

  for (const variable of variables) {
    it(`TP-21 rechaza ${variable} ausente y la nombra`, () => {
      const env: Record<string, string | undefined> = { ...validEnv };
      delete env[variable];
      const error = captureConfigError(() => parseSupabaseConfig(env));
      expect(error.variables).toEqual([variable]);
      expect(error.message).toContain(variable);
    });

    it(`TP-21 rechaza ${variable} vacía como si faltara`, () => {
      const error = captureConfigError(() =>
        parseSupabaseConfig({ ...validEnv, [variable]: "" }),
      );
      expect(error.variables).toEqual([variable]);
    });

    it(`TP-21 rechaza ${variable} con forma inválida sin mostrar su valor`, () => {
      const error = captureConfigError(() =>
        parseSupabaseConfig({ ...validEnv, [variable]: SENTINEL }),
      );
      expect(error.variables).toEqual([variable]);
      expect(error.message).toContain(variable);
      expect(error.message).not.toContain(SENTINEL);
    });
  }

  it("TP-21 rechaza una URL que no es http ni https", () => {
    const error = captureConfigError(() =>
      parseSupabaseConfig({
        ...validEnv,
        NEXT_PUBLIC_SUPABASE_URL: "ftp://abc.supabase.co",
      }),
    );
    expect(error.variables).toEqual(["NEXT_PUBLIC_SUPABASE_URL"]);
  });

  it("TP-21 rechaza claves heredadas sin los prefijos nuevos", () => {
    const error = captureConfigError(() =>
      parseSupabaseConfig({
        ...validEnv,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "eyJhbGciOiJIUzI1NiJ9.anon",
        SUPABASE_SECRET_KEY: "eyJhbGciOiJIUzI1NiJ9.service_role",
      }),
    );
    expect(error.variables).toEqual([
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      "SUPABASE_SECRET_KEY",
    ]);
  });

  it("TP-21 ConfigError es un Error con nombre propio", () => {
    const error = captureConfigError(() => parseSupabaseConfig({}));
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ConfigError");
    expect(error.variables).toHaveLength(3);
  });
});
