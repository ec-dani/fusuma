import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { importSpecifiers } from "./import-specifiers";

describe("Pureza del log (ARCHITECTURE §4)", () => {
  it("TP-05 log.ts importa solo ./contract, sin require ni import dinámico", () => {
    const source = readFileSync(
      fileURLToPath(
        new URL("../../../src/server/classifier/log.ts", import.meta.url),
      ),
      "utf8",
    );

    expect(importSpecifiers(source)).toEqual(["./contract"]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
