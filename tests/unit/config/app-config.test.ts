import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import * as schema from "@/server/config/schema";
import {
  ConfigError,
  parseAppConfig,
  parseSeedConfig,
} from "@/server/config/schema";

const validEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
  SUPABASE_SECRET_KEY: "sb_secret_test123",
  CLASSIFIER_MODEL: "openai/gpt-5-mini",
  AI_GATEWAY_API_KEY: "clave-de-prueba",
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

describe("parseAppConfig", () => {
  it("TP-21 combina la configuración de Supabase y del clasificador", () => {
    expect(parseAppConfig(validEnv)).toEqual({
      supabase: {
        url: "http://127.0.0.1:54321",
        publishableKey: "sb_publishable_test123",
        secretKey: "sb_secret_test123",
      },
      classifier: {
        mode: "live",
        model: "openai/gpt-5-mini",
        reasoning: "low",
        concurrency: 5,
        lowConfidenceThreshold: 0.7,
      },
    });
  });

  it("AT-43 en live sin CLASSIFIER_MODEL la aplicación no arranca y nombra la variable", () => {
    const env: Record<string, string | undefined> = { ...validEnv };
    delete env.CLASSIFIER_MODEL;
    const error = captureConfigError(() => parseAppConfig(env));
    expect(error.variables).toEqual(["CLASSIFIER_MODEL"]);
    expect(error.message).toContain("CLASSIFIER_MODEL");
  });

  it("TP-21 un solo ConfigError nombra las variables inválidas de las dos secciones sin valores", () => {
    const sentinel = "centinela-secreto";
    const error = captureConfigError(() =>
      parseAppConfig({
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
        SUPABASE_SECRET_KEY: sentinel,
        AI_GATEWAY_API_KEY: "clave-de-prueba",
      }),
    );
    expect(error.variables).toEqual([
      "NEXT_PUBLIC_SUPABASE_URL",
      "SUPABASE_SECRET_KEY",
      "CLASSIFIER_MODEL",
    ]);
    expect(error.message).not.toContain(sentinel);
    expect(error.message).not.toContain("sb_publishable_test123");
    expect(error.message).not.toContain("clave-de-prueba");
  });

  it("TP-21 no exige DEMO_PASSWORD", () => {
    expect(() => parseAppConfig(validEnv)).not.toThrow();
  });
});

describe("parseSeedConfig", () => {
  it("TP-21 sin DEMO_PASSWORD lanza ConfigError que la nombra", () => {
    const error = captureConfigError(() => parseSeedConfig({}));
    expect(error.variables).toEqual(["DEMO_PASSWORD"]);
    expect(error.message).toContain("DEMO_PASSWORD");
  });

  it("TP-21 con DEMO_PASSWORD devuelve demoPassword", () => {
    expect(parseSeedConfig({ DEMO_PASSWORD: "contrasena-demo" })).toEqual({
      demoPassword: "contrasena-demo",
    });
  });
});

describe("módulo del esquema (C-03)", () => {
  it("TP-21 exporta las cinco piezas del contrato", () => {
    expect(typeof schema.parseAppConfig).toBe("function");
    expect(typeof schema.parseSupabaseConfig).toBe("function");
    expect(typeof schema.parseClassifierConfig).toBe("function");
    expect(typeof schema.parseSeedConfig).toBe("function");
    expect(typeof schema.ConfigError).toBe("function");
  });

  it("TP-21 no importa server-only ni next y no lee process.env", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/server/config/schema.ts"),
      "utf8",
    );
    expect(source).not.toMatch(
      /from\s+["']server-only["']|import\s+["']server-only["']/,
    );
    expect(source).not.toMatch(/from\s+["']next(\/[^"']*)?["']/);
    expect(source).not.toContain("process.env");
  });
});
