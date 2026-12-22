import type { PlaywrightTestConfig } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";

// La configuración se evalúa al importarla, así que cada caso fija las variables y la recarga.
async function loadConfig(env: {
  E2E_BASE_URL?: string;
  CI?: string;
}): Promise<PlaywrightTestConfig> {
  vi.stubEnv("E2E_BASE_URL", env.E2E_BASE_URL ?? "");
  vi.stubEnv("CI", env.CI ?? "");
  vi.resetModules();
  const loaded = await import("../../playwright.config");
  return loaded.default;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Configuración de Playwright, proyecto e2e", () => {
  it("TP-20 el único proyecto es e2e, en tests/e2e, solo *.spec.ts y con Chromium", async () => {
    const config = await loadConfig({});

    expect(config.projects).toHaveLength(1);
    const [project] = config.projects!;
    expect(project.name).toBe("e2e");
    expect(project.testDir).toBe("tests/e2e");
    expect(project.testMatch).toBe("**/*.spec.ts");
    expect(project.use?.browserName).toBe("chromium");
  });

  it("TP-20 ningún proyecto de la configuración por defecto ejecuta el humo", async () => {
    const config = await loadConfig({});

    for (const project of config.projects!) {
      expect(project.name).not.toBe("smoke");
      expect(String(project.testDir)).not.toContain("smoke");
    }
  });

  it("TP-20 sin E2E_BASE_URL compila y arranca la app local en el puerto 3000", async () => {
    const config = await loadConfig({});

    expect(config.use?.baseURL).toBe("http://localhost:3000");
    expect(config.webServer).toMatchObject({
      command: "npm run build && npm run start",
      url: "http://localhost:3000/favicon.ico",
      reuseExistingServer: true,
    });
  });

  it("TP-20 en CI no reutiliza un servidor ya arrancado", async () => {
    const config = await loadConfig({ CI: "1" });

    expect(config.webServer).toMatchObject({ reuseExistingServer: false });
  });

  it("TP-20 con E2E_BASE_URL usa esa URL y no arranca la app", async () => {
    const config = await loadConfig({ E2E_BASE_URL: "http://127.0.0.1:4000" });

    expect(config.use?.baseURL).toBe("http://127.0.0.1:4000");
    expect(config.webServer).toBeUndefined();
  });

  it("TP-20 rechaza .only y reintenta una vez solo en CI", async () => {
    const local = await loadConfig({});
    const ci = await loadConfig({ CI: "1" });

    expect(local.forbidOnly).toBe(true);
    expect(local.retries).toBe(0);
    expect(ci.forbidOnly).toBe(true);
    expect(ci.retries).toBe(1);
  });

  it("TP-21 el webServer arranca la app con el clasificador falso y conserva el resto del entorno", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("CLASSIFIER_MODE", "live");
    const config = await loadConfig({});

    expect(config.webServer).toMatchObject({
      env: {
        CLASSIFIER_MODE: "fake",
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
      },
    });
  });
  it("TP-20 guarda traza y vídeo solo cuando una prueba falla", async () => {
    const config = await loadConfig({});

    expect(config.use?.trace).toBe("retain-on-failure");
    expect(config.use?.video).toBe("retain-on-failure");
  });

  it("TP-20 sin variables de Supabase el servidor recibe valores de relleno", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    const config = await loadConfig({});

    expect(config.webServer).toMatchObject({
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
        SUPABASE_SECRET_KEY: "sb_secret_test123",
      },
    });
  });

  it("TP-20 los valores de relleno no sobrescriben las variables definidas", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:1");
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      "sb_publishable_real123",
    );
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_real123");
    const config = await loadConfig({});

    expect(config.webServer).toMatchObject({
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:1",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_real123",
        SUPABASE_SECRET_KEY: "sb_secret_real123",
      },
    });
  });
});
