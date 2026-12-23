import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { importSpecifiers } from "./import-specifiers";

const read = (name: string) =>
  readFileSync(
    fileURLToPath(
      new URL(`../../../src/server/classifier/${name}`, import.meta.url),
    ),
    "utf8",
  );

describe("Importaciones de la factoría y del punto de entrada", () => {
  it("AT-43 factory.ts importa solo lo previsto", () => {
    expect(importSpecifiers(read("factory.ts"))).toEqual([
      "../config/schema",
      "./contract",
      "./fake",
      "./live",
      "./log",
      "./pacing",
      "./prompt",
      "./retry",
    ]);
  });

  it("AT-43 index.ts importa solo config, contrato y factoría", () => {
    expect(importSpecifiers(read("index.ts"))).toEqual([
      "../config",
      "./contract",
      "./factory",
    ]);
  });

  it("AT-43 solo live.ts importa ai", () => {
    for (const name of [
      "factory.ts",
      "index.ts",
      "log.ts",
      "retry.ts",
      "fake.ts",
      "prompt.ts",
      "schema.ts",
      "contract.ts",
    ]) {
      expect(importSpecifiers(read(name))).not.toContain("ai");
    }
  });
});
