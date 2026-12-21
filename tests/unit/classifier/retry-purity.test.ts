import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { forbiddenImports } from "../domain/forbidden-imports";

const RETRY = fileURLToPath(
  new URL("../../../src/server/classifier/retry.ts", import.meta.url),
);

describe("Pureza de los reintentos (ARCHITECTURE §4)", () => {
  it("AT-09 solo importa el contrato", () => {
    const source = readFileSync(RETRY, "utf8");

    expect(forbiddenImports(source).sort()).toEqual(["./contract"]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
