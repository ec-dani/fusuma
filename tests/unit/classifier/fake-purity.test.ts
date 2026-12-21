import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { importSpecifiers } from "./import-specifiers";

const FAKE = fileURLToPath(
  new URL("../../../src/server/classifier/fake.ts", import.meta.url),
);

describe("Pureza del clasificador falso (ARCHITECTURE §4)", () => {
  it("TP-23 solo importa zod, las categorías, el contrato y el esquema", () => {
    const source = readFileSync(FAKE, "utf8");

    expect(importSpecifiers(source)).toEqual([
      "../../domain/categories",
      "./contract",
      "./schema",
      "zod",
    ]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
