import type { PlaywrightTestConfig } from "@playwright/test";

// Proyecto smoke: TEST_PLAN §2.1. Fichero propio para que `playwright test` y CI no lo
// ejecuten nunca por defecto (DA-2 de T1-04). Se lanza con `npm run test:smoke`.
// Solo se importan tipos: las pruebas U cargan este fichero desde Vitest (DD-8 de T1-04).

const smokeBaseURL = process.env.SMOKE_BASE_URL;

if (!smokeBaseURL) {
  throw new Error(
    "Falta SMOKE_BASE_URL: la URL pública contra la que se ejecuta el humo (TEST_PLAN §2.1).",
  );
}

const config: PlaywrightTestConfig = {
  forbidOnly: true,
  retries: 0,
  use: {
    baseURL: smokeBaseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "smoke",
      testDir: "tests/smoke",
      testMatch: "**/*.spec.ts",
      use: { browserName: "chromium" },
    },
  ],
};

export default config;
