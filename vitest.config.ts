import type { ViteUserConfig } from "vitest/config";

// Proyectos y convenciones: TEST_PLAN §2.1. Solo se importan tipos (DD-8 de T1-04).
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
          // Los worktrees de otras sesiones no se recogen (MVP_SCOPE §6.1).
          exclude: ["**/node_modules/**", "**/.worktrees/**"],
          // Sin .only ni reintentos (TEST_PLAN §9).
          allowOnly: false,
          retry: 0,
        },
      },
      {
        extends: true,
        test: {
          name: "db",
          include: ["tests/db/**/*.test.ts"],
          exclude: [
            "**/node_modules/**",
            "**/.worktrees/**",
            // Pruebas node:test de T2-01; se migran a este proyecto en T2-08 o T2-10 (DA-5 de T1-04).
            "tests/db/schema/**",
          ],
          // Todas las pruebas DB comparten una única base de datos local.
          fileParallelism: false,
          allowOnly: false,
          retry: 0,
        },
      },
    ],
  },
};

export default config;
