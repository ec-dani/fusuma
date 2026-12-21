import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { forbiddenImports } from "../domain/forbidden-imports";

const FAKE = fileURLToPath(
  new URL("../../../src/server/classifier/fake.ts", import.meta.url),
);

describe("Pureza del clasificador falso (ARCHITECTURE §4)", () => {
  it("TP-23 no importa nada fuera de zod, las categorías del dominio y su carpeta", () => {
    const source = readFileSync(FAKE, "utf8");

    const allowed = ["../../domain/categories", "zod"];

    expect(
      forbiddenImports(source).filter((m) => !allowed.includes(m)),
    ).toEqual([]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
