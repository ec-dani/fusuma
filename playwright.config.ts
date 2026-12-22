import type { PlaywrightTestConfig } from "@playwright/test";

// Proyecto e2e: TEST_PLAN §2.1. El humo tiene su propio fichero (playwright.smoke.config.ts),
// así que la ejecución por defecto nunca lo incluye (DA-2 de T1-04).
// Solo se importan tipos: las pruebas U cargan este fichero desde Vitest (DD-8 de T1-04).

const isCI = Boolean(process.env.CI);
const localBaseURL = "http://localhost:3000";
// Con E2E_BASE_URL la app ya está arrancada y Playwright no la arranca (DA-3 de T1-04).
const externalBaseURL = process.env.E2E_BASE_URL || undefined;

// La app valida su configuración al arrancar (ARCHITECTURE §7.1). E2E siempre usa el
// clasificador falso (TEST_PLAN §2); Supabase sale del entorno o de `.env.local` (DA-2 de T1-05).
// Playwright ya combina `env` con el entorno del proceso; se hace explícito para que se vea.
function webServerEnv(): Record<string, string> {
  const inherited: Record<string, string> = {};
  for (const [name, value] of Object.entries(process.env)) {
    if (value !== undefined) inherited[name] = value;
  }
  // Sin pila local, el proxy y la configuración necesitan valores con la forma correcta (T6-03, DA-7):
  // son de relleno, nunca claves, y no pisan los definidos. Las pruebas con base de datos usan
  // `playwright.db.config.ts`.
  const placeholders: Record<string, string> = {
    NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test123",
    SUPABASE_SECRET_KEY: "sb_secret_test123",
  };
  for (const [name, value] of Object.entries(placeholders)) {
    if (!inherited[name]) inherited[name] = value;
  }
  return { ...inherited, CLASSIFIER_MODE: "fake" };
}

const config: PlaywrightTestConfig = {
  forbidOnly: true,
  // Como máximo un reintento en CI, y solo en E2E (TEST_PLAN §9).
  retries: isCI ? 1 : 0,
  use: {
    baseURL: externalBaseURL ?? localBaseURL,
    trace: "retain-on-failure",
    video: "retain-on-failure",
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
        // `/favicon.ico` queda fuera del `matcher` del proxy: `/` redirige a `/login` y, hasta
        // que exista esa pantalla (T6-01), Playwright no lo daría por listo (T2-11).
        url: `${localBaseURL}/favicon.ico`,
        reuseExistingServer: !isCI,
        timeout: 300_000,
        env: webServerEnv(),
      },
};

export default config;
