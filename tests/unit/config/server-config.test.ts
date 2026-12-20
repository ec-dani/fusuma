import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const validEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
  SUPABASE_SECRET_KEY: "sb_secret_test123",
  CLASSIFIER_MODE: "fake",
  VERCEL_ENV: "",
};

const appVariables = [
  ...Object.keys(validEnv),
  "CLASSIFIER_MODEL",
  "CLASSIFIER_REASONING",
  "CLASSIFIER_CONCURRENCY",
  "LOW_CONFIDENCE_THRESHOLD",
  "AI_GATEWAY_API_KEY",
  "VERCEL_OIDC_TOKEN",
];

function stubEnv(values: Record<string, string>): void {
  for (const name of appVariables) vi.stubEnv(name, values[name] ?? "");
}

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.doUnmock("server-only");
  vi.unstubAllEnvs();
});

describe("envoltorio server-only de la configuración", () => {
  it("TP-21 importarlo fuera del servidor de React falla por server-only", async () => {
    await expect(import("@/server/config")).rejects.toThrow();
  });

  it("TP-21 importarlo no valida nada", async () => {
    vi.doMock("server-only", () => ({}));
    stubEnv({});
    await expect(import("@/server/config")).resolves.toBeDefined();
  });

  it("TP-21 getConfig valida process.env y lanza ConfigError si no es válido", async () => {
    vi.doMock("server-only", () => ({}));
    stubEnv({});
    const { getConfig } = await import("@/server/config");
    const { ConfigError } = await import("@/server/config/schema");
    expect(() => getConfig()).toThrow(ConfigError);
  });

  it("TP-21 getConfig valida una vez y devuelve el mismo objeto", async () => {
    vi.doMock("server-only", () => ({}));
    stubEnv(validEnv);
    const { getConfig } = await import("@/server/config");
    const first = getConfig();
    expect(first.classifier.mode).toBe("fake");
    expect(first.supabase.url).toBe("http://127.0.0.1:54321");

    stubEnv({});
    expect(getConfig()).toBe(first);
  });
});
