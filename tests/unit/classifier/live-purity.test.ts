import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { importSpecifiers } from "./import-specifiers";

const file = (name: string) =>
  fileURLToPath(
    new URL(`../../../src/server/classifier/${name}`, import.meta.url),
  );

describe("Pureza del intento real (ARCHITECTURE §4)", () => {
  it("AT-06 live.ts importa solo lo previsto", () => {
    const source = readFileSync(file("live.ts"), "utf8");

    expect(importSpecifiers(source)).toEqual([
      "../config/schema",
      "./contract",
      "./prompt",
      "./provider-options",
      "./schema",
      "ai",
    ]);
    expect(source).not.toMatch(/\brequire\s*\(/);
    expect(source).not.toMatch(/\bimport\s*\(/);
  });

  it("AT-06 provider-options.ts no importa nada y fija gateway.disallowPromptTraining a true y only a openai", async () => {
    const source = readFileSync(file("provider-options.ts"), "utf8");

    expect(importSpecifiers(source)).toEqual([]);
    const options =
      await import("../../../src/server/classifier/provider-options");
    expect(options.PROVIDER_OPTIONS).toEqual({
      gateway: { disallowPromptTraining: true, only: ["openai"] },
    });
  });
});
