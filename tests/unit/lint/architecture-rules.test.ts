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
    fixture: "no-danger.tsx",
    rule: "react/no-danger",
    paths: ["src/app/sample.tsx", "src/components/sample.tsx"],
  },
  {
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
  ].map((fixture): Sample => ({
    fixture,
    rule: "no-restricted-syntax",
    paths: EVERYWHERE,
  })),
  { fixture: "get-claims.ts", rule: null, paths: EVERYWHERE },
  ...[
    ["ai-static.ts", "no-restricted-imports"],
    ["ai-subpath.ts", "no-restricted-imports"],
    ["ai-type.ts", "no-restricted-imports"],
    ["ai-sdk-provider.ts", "no-restricted-imports"],
    ["ai-reexport.ts", "no-restricted-imports"],
    ["ai-dynamic.ts", "no-restricted-syntax"],
    ["ai-require.ts", "no-restricted-syntax"],
  ].map(([fixture, rule]): Sample => ({
    fixture: fixture!,
    rule: rule!,
    paths: [DOMAIN, TICKETS, APP, CONFIG, SRC_ROOT],
    allowedPaths: [CLASSIFIER],
  })),
  { fixture: "ai-lookalike.ts", rule: null, paths: EVERYWHERE },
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
    fixture: fixture!,
    rule: rule!,
    paths: [DOMAIN, TICKETS, CLASSIFIER],
    allowedPaths: [APP, CONFIG, SRC_ROOT],
  })),
  { fixture: "next-lookalike.ts", rule: null, paths: EVERYWHERE },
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

  for (const sample of SAMPLES) {
    for (const path of sample.allowedPaths ?? []) {
      it(`TP-01 ${sample.fixture} en ${path} no da errores`, async () => {
        expect(await lintSample(sample.fixture, path)).toEqual([]);
      });
    }
    for (const path of sample.paths) {
      const label =
        sample.rule === null ? "no da errores" : `falla con ${sample.rule}`;
      it(`TP-01 ${sample.fixture} en ${path} ${label}`, async () => {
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
