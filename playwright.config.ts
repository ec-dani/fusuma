import type { PlaywrightTestConfig } from "@playwright/test";

// Proyecto e2e: TEST_PLAN §2.1. El humo tiene su propio fichero (playwright.smoke.config.ts),
// así que la ejecución por defecto nunca lo incluye (DA-2 de T1-04).
// Solo se importan tipos: las pruebas U cargan este fichero desde Vitest (DD-8 de T1-04).

const isCI = Boolean(process.env.CI);
const localBaseURL = "http://localhost:3000";
// Con E2E_BASE_URL la app ya está arrancada y Playwright no la arranca (DA-3 de T1-04).
const externalBaseURL = process.env.E2E_BASE_URL || undefined;

const config: PlaywrightTestConfig = {
  forbidOnly: true,
  // Como máximo un reintento en CI, y solo en E2E (TEST_PLAN §9).
  retries: isCI ? 1 : 0,
  use: {
    baseURL: externalBaseURL ?? localBaseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "e2e",
      testDir: "tests/e2e",
      testMatch: "**/*.spec.ts",
      use: { browserName: "chromium" },
    },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        // E2E corre sobre la app compilada, como en CI (TEST_PLAN §2, DP-04).
        command: "npm run build && npm run start",
        url: localBaseURL,
        reuseExistingServer: !isCI,
        timeout: 300_000,
      },
};

export default config;
