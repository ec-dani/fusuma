import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const FIXTURES_DIR = resolve(ROOT, "tests/lint-fixtures");

// Carpetas de src/ donde se comprueba cada regla (DD-1 de T1-03).
const DOMAIN = "src/domain/sample.ts";
const TICKETS = "src/server/tickets/sample.ts";
const CLASSIFIER = "src/server/classifier/sample.ts";
const APP = "src/app/sample.ts";
const CONFIG = "src/server/config/sample.ts";
const SRC_ROOT = "src/sample.ts";

const EVERYWHERE = [DOMAIN, TICKETS, CLASSIFIER, APP, CONFIG, SRC_ROOT];

type Sample = {
  /** Criterio de aceptación que demuestra la muestra (TP-01 CA-n). */
  ca: string;
  fixture: string;
  /** Regla con la que debe fallar en todas las rutas de `forbidden`; `null` si no debe fallar. */
  rule: string | null;
  /** Rutas virtuales de src/ donde la muestra debe fallar (o, si `rule` es null, donde no debe fallar). */
  paths: string[];
  /** Rutas donde la muestra no debe dar ningún error. */
  allowedPaths?: string[];
};

// Única asociación entre muestras, reglas y rutas (§3 de la especificación).
const SAMPLES: Sample[] = [
  {
    ca: "CA-2",
    fixture: "no-danger.tsx",
    rule: "react/no-danger",
    paths: ["src/app/sample.tsx", "src/components/sample.tsx"],
  },
  {
    ca: "CA-2",
    fixture: "text-render.tsx",
    rule: null,
    paths: ["src/app/sample.tsx", "src/components/sample.tsx"],
  },
  ...[
    "get-session-member.ts",
    "get-session-optional.ts",
    "get-session-destructure.ts",
    "get-session-alias.ts",
    "get-session-nested.ts",
    "get-session-computed.ts",
  ].map((fixture): Sample => ({
    ca: "CA-3",
    fixture,
    rule: "no-restricted-syntax",
    paths: EVERYWHERE,
  })),
  { ca: "CA-3", fixture: "get-claims.ts", rule: null, paths: EVERYWHERE },
  ...[
    ["ai-static.ts", "no-restricted-imports"],
    ["ai-subpath.ts", "no-restricted-imports"],
    ["ai-type.ts", "no-restricted-imports"],
    ["ai-sdk-provider.ts", "no-restricted-imports"],
    ["ai-reexport.ts", "no-restricted-imports"],
    ["ai-dynamic.ts", "no-restricted-syntax"],
    ["ai-require.ts", "no-restricted-syntax"],
  ].map(([fixture, rule]): Sample => ({
    ca: "CA-4",
    fixture: fixture!,
    rule: rule!,
    paths: [DOMAIN, TICKETS, APP, CONFIG, SRC_ROOT],
    allowedPaths: [CLASSIFIER],
  })),
  { ca: "CA-4", fixture: "ai-lookalike.ts", rule: null, paths: EVERYWHERE },
  ...[
    ["next-static.ts", "no-restricted-imports"],
    ["next-bare.ts", "no-restricted-imports"],
    ["next-reexport.ts", "no-restricted-imports"],
    ["next-dynamic.ts", "no-restricted-syntax"],
    ["next-require.ts", "no-restricted-syntax"],
    ["server-only-static.ts", "no-restricted-imports"],
    ["server-only-dynamic.ts", "no-restricted-syntax"],
    ["server-only-require.ts", "no-restricted-syntax"],
  ].map(([fixture, rule]): Sample => ({
    ca: "CA-5",
    fixture: fixture!,
    rule: rule!,
    paths: [DOMAIN, TICKETS, CLASSIFIER],
    allowedPaths: [APP, CONFIG, SRC_ROOT],
  })),
  { ca: "CA-5", fixture: "next-lookalike.ts", rule: null, paths: EVERYWHERE },
  // Otras extensiones de src/ (S1 de la revisión de seguridad): sin hueco por tipo de fichero.
  {
    ca: "CA-3",
    fixture: "get-session-js.mjs",
    rule: "no-restricted-syntax",
    paths: [
      "src/app/sample.mjs",
      "src/app/sample.js",
      "src/app/sample.jsx",
      "src/domain/sample.mjs",
    ],
  },
  {
    ca: "CA-4",
    fixture: "ai-static-js.mjs",
    rule: "no-restricted-imports",
    paths: ["src/app/sample.mjs", "src/app/sample.js", "src/domain/sample.jsx"],
    allowedPaths: ["src/server/classifier/sample.mjs"],
  },
  {
    ca: "CA-4",
    fixture: "ai-require-js.cjs",
    rule: "no-restricted-syntax",
    paths: ["src/app/sample.cjs"],
    allowedPaths: ["src/server/classifier/sample.cjs"],
  },
  {
    ca: "CA-4",
    fixture: "ai-static.ts",
    rule: "no-restricted-imports",
    paths: ["src/domain/sample.mts", "src/app/sample.cts"],
  },
  {
    ca: "CA-5",
    fixture: "next-static-js.mjs",
    rule: "no-restricted-imports",
    paths: [
      "src/domain/sample.mjs",
      "src/server/tickets/sample.js",
      "src/server/classifier/sample.jsx",
    ],
    allowedPaths: ["src/app/sample.mjs"],
  },
  {
    ca: "CA-5",
    fixture: "next-static.ts",
    rule: "no-restricted-imports",
    paths: ["src/domain/sample.mts", "src/server/tickets/sample.cts"],
  },
];

const eslint = new ESLint({ cwd: ROOT });

async function lintSample(fixture: string, virtualPath: string) {
  const code = readFileSync(resolve(FIXTURES_DIR, fixture), "utf8");
  const [result] = await eslint.lintText(code, {
    filePath: resolve(ROOT, virtualPath),
  });
  if (!result) throw new Error(`Sin resultado para ${virtualPath}`);
  // Un fichero ignorado o con error de análisis daría un falso verde.
  for (const message of result.messages) {
    expect(message.ruleId, `${virtualPath}: ${message.message}`).not.toBeNull();
  }
  return result.messages;
}

// La primera llamada carga la configuración de ESLint y, con toda la suite en paralelo, pasa de 5 s.
describe("TP-01 muestras de reglas de lint", { timeout: 60_000 }, () => {
  it("TP-01 CA-6 cada muestra de tests/lint-fixtures está en la tabla y cada fila tiene su fichero", () => {
    const inFolder = readdirSync(FIXTURES_DIR).sort();
    const inTable = [
      ...new Set(SAMPLES.map((sample) => sample.fixture)),
    ].sort();
    expect(inTable).toEqual(inFolder);
  });

  it("TP-01 CA-6 npm run lint no analiza ninguna muestra", async () => {
    for (const fixture of readdirSync(FIXTURES_DIR)) {
      const ignored = await eslint.isPathIgnored(
        resolve(FIXTURES_DIR, fixture),
      );
      expect(ignored, fixture).toBe(true);
    }
  });

  for (const sample of SAMPLES) {
    for (const path of sample.allowedPaths ?? []) {
      it(`TP-01 ${sample.ca} ${sample.fixture} en ${path} no da errores`, async () => {
        expect(await lintSample(sample.fixture, path)).toEqual([]);
      });
    }
    for (const path of sample.paths) {
      const label =
        sample.rule === null ? "no da errores" : `falla con ${sample.rule}`;
      it(`TP-01 ${sample.ca} ${sample.fixture} en ${path} ${label}`, async () => {
        const messages = await lintSample(sample.fixture, path);
        if (sample.rule === null) {
          expect(messages).toEqual([]);
        } else {
          expect(messages.length).toBeGreaterThan(0);
          expect([...new Set(messages.map((m) => m.ruleId))]).toEqual([
            sample.rule,
          ]);
          expect(messages.every((m) => m.severity === 2)).toBe(true);
        }
      });
    }
  }
});

describe("TP-01 CA-1 el repositorio pasa el lint", () => {
  it("TP-01 CA-1 eslint sobre el repositorio no da ningún error", async () => {
    const results = await eslint.lintFiles(["."]);
    const errors = results.flatMap((result) =>
      result.messages
        .filter((message) => message.severity === 2)
        .map(
          (message) =>
            `${result.filePath}: ${message.ruleId} ${message.message}`,
        ),
    );
    expect(errors).toEqual([]);
  }, 120_000);
});
