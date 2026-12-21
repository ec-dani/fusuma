import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { importSpecifiers } from "./import-specifiers";

const PROMPT = fileURLToPath(
  new URL("../../../src/server/classifier/prompt.ts", import.meta.url),
);

describe("Pureza del prompt (ARCHITECTURE §4)", () => {
  it("AT-06 no importa nada", () => {
    const source = readFileSync(PROMPT, "utf8");

    expect(importSpecifiers(source)).toEqual([]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });
});
