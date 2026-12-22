import type { PlaywrightTestConfig } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";

// Valores inventados con la convención del repositorio (REV-04): no son claves.
const STATUS = [
  'API_URL="http://127.0.0.1:54321"',
  'PUBLISHABLE_KEY="sb_publishable_test123"',
  'SECRET_KEY="sb_secret_test123"',
].join("\n");

// La configuración se evalúa al importarla, así que cada caso fija las variables y la recarga.
async function loadConfig(env: {
  CI?: string;
  url?: string;
  status?: string;
}): Promise<PlaywrightTestConfig> {
  vi.stubEnv("E2E_BASE_URL", "");
  vi.stubEnv("CI", env.CI ?? "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", env.url ?? "");
  vi.stubEnv("DEMO_PASSWORD", "");
  vi.resetModules();
  vi.doMock("../db/harness/sql", () => ({
    run: () => ({ status: 0, stdout: env.status ?? STATUS, stderr: "" }),
  }));
  const loaded = await import("../../playwright.db.config");
  return loaded.default;
}

afterEach(() => {
  vi.doUnmock("../db/harness/sql");
  vi.unstubAllEnvs();
});

describe("Configuración de Playwright, proyecto e2e-db", () => {
  it("TP-20 el único proyecto es e2e-db, en tests/e2e-db y con Chromium", async () => {
    const config = await loadConfig({ url: "http://127.0.0.1:1" });

    expect(config.projects).toHaveLength(1);
    const [project] = config.projects!;
    expect(project.name).toBe("e2e-db");
    expect(project.testDir).toBe("tests/e2e-db");
    expect(project.testMatch).toBe("**/*.spec.ts");
    expect(project.use?.browserName).toBe("chromium");
  });

  it("TP-20 compila y arranca la app con el clasificador falso y siembra en el globalSetup", async () => {
    const config = await loadConfig({ url: "http://127.0.0.1:1" });

    expect(config.globalSetup).toBe("./tests/e2e-db/harness/global-setup.ts");
    expect(config.webServer).toMatchObject({
      command: "npm run build && npm run start",
      url: "http://localhost:3000/favicon.ico",
      env: { CLASSIFIER_MODE: "fake" },
    });
  });

  it("TP-20 sin NEXT_PUBLIC_SUPABASE_URL lee la pila al cargarse y la pasa al servidor", async () => {
    const config = await loadConfig({});

    expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toBe("http://127.0.0.1:54321");
    expect(process.env.SUPABASE_SECRET_KEY).toBe("sb_secret_test123");
    expect(config.webServer).toMatchObject({
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
        SUPABASE_SECRET_KEY: "sb_secret_test123",
      },
    });
    expect(process.env.DEMO_PASSWORD).toBeTruthy();
  });

  it("TP-20 con la variable definida no consulta la pila", async () => {
    const status = vi.fn();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:1");
    vi.resetModules();
    vi.doMock("../db/harness/sql", () => ({ run: status }));
    await import("../../playwright.db.config");
    expect(status).not.toHaveBeenCalled();
  });

  it("TP-20 una salida incompleta de supabase status impide cargar la configuración", async () => {
    await expect(loadConfig({ status: 'API_URL="x"' })).rejects.toThrow(
      /supabase status/,
    );
  });

  it("TP-20 rechaza .only, reintenta una vez solo en CI y guarda vídeo y traza solo en fallo", async () => {
    const local = await loadConfig({ url: "http://127.0.0.1:1" });
    const ci = await loadConfig({ CI: "1", url: "http://127.0.0.1:1" });

    expect(local.forbidOnly).toBe(true);
    expect(local.retries).toBe(0);
    expect(ci.retries).toBe(1);
    expect(local.use?.video).toBe("retain-on-failure");
    expect(local.use?.trace).toBe("retain-on-failure");
  });
});
