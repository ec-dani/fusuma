import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

// process.exit y stderr se sustituyen en todos los casos: ninguno puede terminar Vitest.
let exitSpy: ReturnType<typeof vi.spyOn>;
let stderrSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  exitSpy = vi
    .spyOn(process, "exit")
    .mockImplementation((() => undefined) as never);
  stderrSpy = vi.spyOn(process.stderr, "write").mockImplementation(((
    _chunk: unknown,
    callback?: unknown,
  ) => {
    if (typeof callback === "function") callback();
    return true;
  }) as never);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function stderrOutput(): string {
  return stderrSpy.mock.calls.map(([chunk]) => String(chunk)).join("");
}

describe("register() valida la configuración al arrancar", () => {
  it("AT-43 en nodejs con un entorno inválido en Vercel lanza ConfigError", async () => {
    stubEnv({ NEXT_RUNTIME: "nodejs", VERCEL_ENV: "production" });
    await expect(register()).rejects.toBeInstanceOf(ConfigError);
  });

  it("AT-43 en nodejs con CLASSIFIER_MODE=fake y VERCEL_ENV=production en Vercel lanza y nombra CLASSIFIER_MODE", async () => {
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

  it("TP-21 con un entorno válido, en build o en edge no termina el proceso", async () => {
    stubEnv({ ...validEnv, NEXT_RUNTIME: "nodejs" });
    await register();
    stubEnv({ NEXT_RUNTIME: "nodejs", NEXT_PHASE: "phase-production-build" });
    await register();
    stubEnv({ NEXT_RUNTIME: "edge" });
    await register();
    expect(exitSpy).not.toHaveBeenCalled();
  });
});

describe("register() fuera de un despliegue de Vercel (DA-6)", () => {
  for (const vercelEnv of ["", "development"]) {
    it(`AT-43 con VERCEL_ENV=«${vercelEnv}» y un entorno inválido escribe el error y termina con código 1`, async () => {
      stubEnv({
        ...validEnv,
        SUPABASE_SECRET_KEY: "centinela-secreto",
        CLASSIFIER_MODE: "",
        NEXT_RUNTIME: "nodejs",
        VERCEL_ENV: vercelEnv,
      });

      await expect(register()).resolves.toBeUndefined();

      expect(exitSpy).toHaveBeenCalledWith(1);
      const output = stderrOutput();
      expect(output).toContain("SUPABASE_SECRET_KEY");
      expect(output).toContain("CLASSIFIER_MODEL");
      expect(output).not.toContain("centinela-secreto");
    });
  }

  it("AT-43 con VERCEL_ENV=preview sigue lanzando y no termina el proceso", async () => {
    stubEnv({ NEXT_RUNTIME: "nodejs", VERCEL_ENV: "preview" });
    await expect(register()).rejects.toBeInstanceOf(ConfigError);
    expect(exitSpy).not.toHaveBeenCalled();
  });
});
