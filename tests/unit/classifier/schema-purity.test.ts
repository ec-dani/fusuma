import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { forbiddenImports } from "../domain/forbidden-imports";

const SCHEMA = fileURLToPath(
  new URL("../../../src/server/classifier/schema.ts", import.meta.url),
);

describe("Pureza del esquema del clasificador (ARCHITECTURE §4)", () => {
  it("AT-08 solo importa zod y las categorías del dominio", () => {
    const source = readFileSync(SCHEMA, "utf8");

    expect(forbiddenImports(source).sort()).toEqual([
      "../../domain/categories",
      "zod",
    ]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
