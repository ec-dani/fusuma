import { afterEach, describe, expect, it, vi } from "vitest";

import { register } from "@/instrumentation";
import { ConfigError } from "@/server/config/schema";

const validEnv: Record<string, string> = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
  SUPABASE_SECRET_KEY: "sb_secret_test123",
  CLASSIFIER_MODE: "fake",
};

const variables = [
  ...Object.keys(validEnv),
  "CLASSIFIER_MODEL",
  "CLASSIFIER_REASONING",
  "CLASSIFIER_CONCURRENCY",
  "LOW_CONFIDENCE_THRESHOLD",
  "AI_GATEWAY_API_KEY",
  "VERCEL_OIDC_TOKEN",
  "VERCEL_ENV",
  "NEXT_PHASE",
  "NEXT_RUNTIME",
];

function stubEnv(values: Record<string, string>): void {
  for (const name of variables) vi.stubEnv(name, values[name] ?? "");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("register() valida la configuración al arrancar", () => {
  it("AT-43 en nodejs con un entorno inválido lanza ConfigError y el servidor no arranca", async () => {
    stubEnv({ NEXT_RUNTIME: "nodejs" });
    await expect(register()).rejects.toBeInstanceOf(ConfigError);
  });

  it("AT-43 en nodejs con CLASSIFIER_MODE=fake y VERCEL_ENV=production lanza y nombra CLASSIFIER_MODE", async () => {
    stubEnv({ ...validEnv, NEXT_RUNTIME: "nodejs", VERCEL_ENV: "production" });
    await expect(register()).rejects.toThrow("CLASSIFIER_MODE");
  });

  it("TP-21 en nodejs con un entorno válido termina sin error", async () => {
    stubEnv({ ...validEnv, NEXT_RUNTIME: "nodejs" });
    await expect(register()).resolves.toBeUndefined();
  });

  it("TP-15 durante next build no valida aunque el entorno esté vacío", async () => {
    stubEnv({ NEXT_RUNTIME: "nodejs", NEXT_PHASE: "phase-production-build" });
    await expect(register()).resolves.toBeUndefined();
  });

  it("TP-21 en el runtime edge no valida", async () => {
    stubEnv({ NEXT_RUNTIME: "edge" });
    await expect(register()).resolves.toBeUndefined();
  });
});
