import type { PlaywrightTestConfig } from "@playwright/test";
import { resolveStackEnv } from "./tests/e2e-db/harness/supabase-env";

// Proyecto e2e-db: TEST_PLAN §2.1. Fichero propio, como el humo, para que `npm run test:e2e` y el gate de
// `verify` no necesiten la pila local (DA-7 de T6-03). Se lanza con `npm run test:e2e:db`.
// Las claves de `supabase status` se leen al cargar la configuración: el `webServer` arranca antes que el
// `globalSetup` y `NEXT_PUBLIC_*` se incrusta en el build. No se escriben en disco ni se imprimen.
Object.assign(process.env, resolveStackEnv(process.env));

const isCI = Boolean(process.env.CI);
const localBaseURL = "http://localhost:3000";

function webServerEnv(): Record<string, string> {
  const inherited: Record<string, string> = {};
  for (const [name, value] of Object.entries(process.env)) {
    if (value !== undefined) inherited[name] = value;
  }
  return { ...inherited, CLASSIFIER_MODE: "fake" };
}

const config: PlaywrightTestConfig = {
  forbidOnly: true,
  // Un solo trabajador: todas las suites comparten la misma base de datos y cada una la vacía al empezar
  // (`resetData`); con varios trabajadores se pisarían los datos entre sí.
  workers: 1,
  // Como máximo un reintento en CI, y solo en E2E (TEST_PLAN §9).
  retries: isCI ? 1 : 0,
  globalSetup: "./tests/e2e-db/harness/global-setup.ts",
  use: {
    baseURL: localBaseURL,
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "e2e-db",
      testDir: "tests/e2e-db",
      testMatch: "**/*.spec.ts",
      use: { browserName: "chromium" },
    },
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: `${localBaseURL}/favicon.ico`,
    // Nunca se reutiliza un servidor ya arrancado: el de `test:e2e` se compiló con valores de relleno.
    reuseExistingServer: false,
    timeout: 300_000,
    env: webServerEnv(),
  },
};

export default config;
