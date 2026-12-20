import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { forbiddenImports } from "../domain/forbidden-imports";

const CONTRACT = fileURLToPath(
  new URL("../../../src/server/classifier/contract.ts", import.meta.url),
);

describe("Pureza del contrato del clasificador (ARCHITECTURE §4, C-06)", () => {
  it("TP-22 no importa AI SDK, Next, server-only ni módulos de Node", () => {
    const source = readFileSync(CONTRACT, "utf8");

    const allowed = ["../../domain/categories"];
    expect(forbiddenImports(source).filter((s) => !allowed.includes(s))).toEqual([]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
