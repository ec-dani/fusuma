import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // DA-1 (propuesta aplicada en la base inicial): el harness y el registro de cambios
    // tienen sus propias reglas y solo se tocan en un cambio de tipo harness (HR-09).
    "scripts/harness/**",
    "changes/**",
    // Worktrees de otros cambios dentro del repositorio (MVP_SCOPE §6.1, CHG-001):
    // cada uno se comprueba en su propia carpeta.
    ".worktrees/**",
  ]),
]);

export default eslintConfig;
