import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

describe("TP-01 CA-1 formato del repositorio", () => {
  it("TP-01 CA-1 package.json declara format y format:check con Prettier", () => {
    const pkg = JSON.parse(
      readFileSync(resolve(ROOT, "package.json"), "utf8"),
    ) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts["format"]).toBe("prettier --write .");
    expect(pkg.scripts["format:check"]).toBe("prettier --check .");
    expect(pkg.scripts["lint"]).toBe("eslint");
  });

  it("TP-01 CA-1 .prettierignore excluye el harness y la documentación que no se formatea (DA-2)", () => {
    const lines = readFileSync(resolve(ROOT, ".prettierignore"), "utf8")
      .split("\n")
      .map((line) => line.trim());
    for (const entry of [
      ".claude/",
      "CLAUDE.md",
      "AGENTS.md",
      "README.md",
      "REVISION_ARRANQUE.md",
    ]) {
      expect(lines, entry).toContain(entry);
    }
  });

  it("TP-01 CA-1 prettier --check . no encuentra ficheros sin formato", () => {
    const prettier = resolve(ROOT, "node_modules/prettier/bin/prettier.cjs");
    const result = spawnSync(process.execPath, [prettier, "--check", "."], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const unformatted = (result.stderr + result.stdout)
      .split("\n")
      .filter((line) => line.includes("[warn]"));
    expect(unformatted).toEqual([]);
    expect(result.status).toBe(0);
  }, 120_000);
});
