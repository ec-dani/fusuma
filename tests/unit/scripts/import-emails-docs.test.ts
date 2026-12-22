import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("documentación del script import:emails", () => {
  it("AT-04 CLI: package.json define import:emails y el README documenta su uso, variables y códigos de salida", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts["import:emails"]).toBe(
      "tsx --env-file-if-exists=.env.local scripts/import-emails.ts",
    );

    const readme = readFileSync("README.md", "utf8");
    const start = readme.indexOf("npm run import:emails");
    expect(start).toBeGreaterThan(-1);
    const section = readme.slice(start, start + 1500);
    for (const text of [
      "NEXT_PUBLIC_SUPABASE_URL",
      "SUPABASE_SECRET_KEY",
      "CLASSIFIER_MODE",
      "Destino",
      "0",
      "1",
      "2",
    ]) {
      expect(section).toContain(text);
    }
  });
});
