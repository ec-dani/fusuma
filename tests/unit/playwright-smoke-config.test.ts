import type { PlaywrightTestConfig } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";

// La configuración se evalúa al importarla, así que cada caso fija la variable y la recarga.
async function loadSmokeConfig(
  smokeBaseUrl: string,
): Promise<PlaywrightTestConfig> {
  vi.stubEnv("SMOKE_BASE_URL", smokeBaseUrl);
  vi.resetModules();
  const loaded = await import("../../playwright.smoke.config");
  return loaded.default;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Configuración de Playwright, proyecto smoke", () => {
  it("TP-20 sin SMOKE_BASE_URL la configuración falla con un mensaje que la nombra", async () => {
    await expect(loadSmokeConfig("")).rejects.toThrow("SMOKE_BASE_URL");
  });

  it("TP-20 el único proyecto es smoke, en tests/smoke y solo *.spec.ts", async () => {
    const config = await loadSmokeConfig("https://fusuma.example.test");

    expect(config.projects).toHaveLength(1);
    const [project] = config.projects!;
    expect(project.name).toBe("smoke");
    expect(project.testDir).toBe("tests/smoke");
    expect(project.testMatch).toBe("**/*.spec.ts");
  });

  it("TP-20 usa SMOKE_BASE_URL como URL base y nunca arranca la app", async () => {
    const config = await loadSmokeConfig("https://fusuma.example.test");

    expect(config.use?.baseURL).toBe("https://fusuma.example.test");
    expect(config.webServer).toBeUndefined();
  });

  it("TP-20 rechaza .only y no reintenta", async () => {
    const config = await loadSmokeConfig("https://fusuma.example.test");

    expect(config.forbidOnly).toBe(true);
    expect(config.retries).toBe(0);
  });
});
