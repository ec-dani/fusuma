import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Todas las extensiones de código: un fichero .js o .mts bajo src/ no puede quedar sin reglas.
const SOURCE_EXTENSIONS = "{js,jsx,mjs,cjs,ts,tsx,mts,cts}";

// SEC-06: la identidad se verifica con getClaims, nunca con getSession (ARCHITECTURE §6).
// Detecta auth.getSession y x.auth.getSession (también con ?. y con acceso computado), y la desestructuración de
// getSession desde auth: directa, con alias o anidada. No ve una variable intermedia con otro
// nombre; eso lo cubre la revisión de código (DD-2 de T1-03).
const getSessionSelectors = [
  "MemberExpression[property.name='getSession'][object.name='auth']",
  "MemberExpression[property.name='getSession'][object.property.name='auth']",
  "MemberExpression[computed=true][property.value='getSession'][object.name='auth']",
  "MemberExpression[computed=true][property.value='getSession'][object.property.name='auth']",
  "VariableDeclarator[init.name='auth'] > ObjectPattern > Property[key.name='getSession']",
  "VariableDeclarator[init.property.name='auth'] > ObjectPattern > Property[key.name='getSession']",
  "Property[key.name='auth'] > ObjectPattern > Property[key.name='getSession']",
].map((selector) => ({
  selector,
  message:
    "auth.getSession lee la cookie sin validarla: usa auth.getClaims() (SEC-06, ARCHITECTURE §6).",
}));

// Fronteras de importación de src/ (ARCHITECTURE §4, AI_SPECIFICATION §1; DD-1 de T1-03).
// ESLint aplica una sola configuración por regla y fichero: los bloques de abajo son disjuntos
// para que ninguno borre la restricción de otro.
const aiMessage =
  "Solo src/server/classifier/ importa AI SDK; el resto usa el contrato del clasificador (AI_SPECIFICATION §1).";

const aiImports = {
  paths: [{ name: "ai", message: aiMessage }],
  patterns: [{ group: ["ai/*", "@ai-sdk/*"], message: aiMessage }],
};

const aiSyntax = [
  {
    selector: "ImportExpression[source.value=/^(ai(\\/|$)|@ai-sdk\\/)/]",
    message: aiMessage,
  },
  {
    selector:
      "CallExpression[callee.name='require'][arguments.0.value=/^(ai(\\/|$)|@ai-sdk\\/)/]",
    message: aiMessage,
  },
];

const nextMessage =
  "domain/, server/tickets/ y server/classifier/ no importan nada de Next ni server-only, para que los scripts los usen igual (ARCHITECTURE §4, IR-05).";

const nextImports = {
  paths: [
    { name: "next", message: nextMessage },
    { name: "server-only", message: nextMessage },
  ],
  patterns: [{ group: ["next/*"], message: nextMessage }],
};

const nextSyntax = [
  {
    selector: "ImportExpression[source.value=/^(next(\\/|$)|server-only$)/]",
    message: nextMessage,
  },
  {
    selector:
      "CallExpression[callee.name='require'][arguments.0.value=/^(next(\\/|$)|server-only$)/]",
    message: nextMessage,
  },
];

function boundaryRules({ ai, next }) {
  return {
    "no-restricted-imports": [
      "error",
      {
        paths: [
          ...(ai ? aiImports.paths : []),
          ...(next ? nextImports.paths : []),
        ],
        patterns: [
          ...(ai ? aiImports.patterns : []),
          ...(next ? nextImports.patterns : []),
        ],
      },
    ],
    "no-restricted-syntax": [
      "error",
      ...getSessionSelectors,
      ...(ai ? aiSyntax : []),
      ...(next ? nextSyntax : []),
    ],
  };
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Solo extensiones que admiten JSX: el plugin react de eslint-config-next no está en .cjs, .mts ni .cts.
    files: ["**/*.{js,jsx,mjs,ts,tsx}"],
    rules: {
      // SEC-11: el cuerpo del correo se muestra como texto. eslint-config-next no activa esta regla.
      "react/no-danger": "error",
    },
  },
  {
    // (a) Dominio y servicios de tickets: sin AI SDK.
    files: [
      `src/domain/**/*.${SOURCE_EXTENSIONS}`,
      `src/server/tickets/**/*.${SOURCE_EXTENSIONS}`,
    ],
    rules: boundaryRules({ ai: true, next: true }),
  },
  {
    // (b) Clasificador: es el único que puede importar AI SDK.
    files: [`src/server/classifier/**/*.${SOURCE_EXTENSIONS}`],
    rules: boundaryRules({ ai: false, next: true }),
  },
  {
    // (c) El resto de src/: sin AI SDK.
    files: [`src/**/*.${SOURCE_EXTENSIONS}`],
    ignores: [
      "src/domain/**",
      "src/server/tickets/**",
      "src/server/classifier/**",
    ],
    rules: boundaryRules({ ai: true, next: false }),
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
