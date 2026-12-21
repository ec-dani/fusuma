import type { ViteUserConfig } from "vitest/config";

// Proyectos y convenciones: TEST_PLAN §2.1. Solo se importan tipos (DD-8 de T1-04).

// Los worktrees de otras sesiones no se recogen (MVP_SCOPE §6.1).
const commonExclude = ["**/node_modules/**", "**/.worktrees/**"];

// Sin .only ni reintentos (TEST_PLAN §9).
const strictRun = { allowOnly: false, retry: 0 };

const config: ViteUserConfig = {
  resolve: {
    // Alias `@/` del tsconfig.json (DA-4 de T1-04).
    tsconfigPaths: true,
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["tests/unit/**/*.test.ts"],
          exclude: commonExclude,
          ...strictRun,
        },
      },
      {
        extends: true,
        test: {
          name: "db",
          include: ["tests/db/**/*.test.ts"],
          exclude: [
            ...commonExclude,
            // Pruebas node:test de T2-01; se migran a este proyecto en T2-08 o T2-10 (DA-5 de T1-04).
            "tests/db/schema/**",
          ],
          // Recrea la base y prepara el entorno local una vez por ejecución (C-02, T2-08).
          globalSetup: ["tests/db/harness/globalSetup.ts"],
          // Cada consulta pasa por la CLI de Supabase y puede tardar varios segundos.
          testTimeout: 60_000,
          // Todas las pruebas DB comparten una única base de datos local.
          fileParallelism: false,
          ...strictRun,
        },
      },
    ],
  },
};

export default config;
