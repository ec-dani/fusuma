import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// SEC-06: la identidad se verifica con getClaims, nunca con getSession (ARCHITECTURE §6).
// Detecta auth.getSession y x.auth.getSession (también con ?.), y la desestructuración de
// getSession desde auth: directa, con alias o anidada. No ve una variable intermedia con otro
// nombre; eso lo cubre la revisión de código (DD-2 de T1-03).
const getSessionSelectors = [
  "MemberExpression[property.name='getSession'][object.name='auth']",
  "MemberExpression[property.name='getSession'][object.property.name='auth']",
  "VariableDeclarator[init.name='auth'] > ObjectPattern > Property[key.name='getSession']",
  "VariableDeclarator[init.property.name='auth'] > ObjectPattern > Property[key.name='getSession']",
  "Property[key.name='auth'] > ObjectPattern > Property[key.name='getSession']",
].map((selector) => ({
  selector,
  message:
    "auth.getSession lee la cookie sin validarla: usa auth.getClaims() (SEC-06, ARCHITECTURE §6).",
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx}"],
    rules: {
      // SEC-11: el cuerpo del correo se muestra como texto. eslint-config-next no activa esta regla.
      "react/no-danger": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: { "no-restricted-syntax": ["error", ...getSessionSelectors] },
  },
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
    // Muestras de código que incumplen las reglas a propósito (TP-01, T1-03).
    "tests/lint-fixtures/**",
  ]),
]);

export default eslintConfig;
