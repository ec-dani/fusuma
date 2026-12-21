import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { forbiddenImports } from "../domain/forbidden-imports";

const PROMPT = fileURLToPath(
  new URL("../../../src/server/classifier/prompt.ts", import.meta.url),
);

describe("Pureza del prompt (ARCHITECTURE §4)", () => {
  it("AT-06 no importa nada fuera de la carpeta del clasificador", () => {
    const source = readFileSync(PROMPT, "utf8");

    expect(forbiddenImports(source)).toEqual([]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
