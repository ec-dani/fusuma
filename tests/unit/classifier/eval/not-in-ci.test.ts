import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

describe("eval:classifier fuera de CI", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
    scripts: Record<string, string>;
  };

  it("AT-38 existe con tsx y el fichero de entorno, y ningún script test:* ni workflow lo invoca", () => {
    expect(pkg.scripts["eval:classifier"]).toBe(
      "tsx --env-file-if-exists=.env.local scripts/eval-classifier.ts",
    );
    for (const [name, command] of Object.entries(pkg.scripts)) {
      if (name === "eval:classifier") continue;
      expect(command, name).not.toMatch(/eval:classifier|eval-classifier/);
    }
    const workflows = join(ROOT, ".github", "workflows");
    for (const file of readdirSync(workflows)) {
      const text = readFileSync(join(workflows, file), "utf8");
      expect(text, file).not.toMatch(/eval:classifier|eval-classifier/);
    }
  });

  it("AT-38 el script no importa ai ni @ai-sdk", () => {
    const text = readFileSync(
      join(ROOT, "scripts", "eval-classifier.ts"),
      "utf8",
    );

    expect(text).not.toMatch(/from ["'](ai|@ai-sdk\/[^"']+)["']/);
  });

  it("AT-38 ejecutado con tsx fuera de Next y un --set inválido sale con 2 sin fallar por server-only", () => {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/eval-classifier.ts", "--set", "nada"],
      {
        cwd: ROOT,
        encoding: "utf8",
        env: { PATH: process.env.PATH ?? "", NODE_ENV: "test" },
      },
    );

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Uso:");
    expect(result.stderr).not.toContain("server-only");
  }, 60_000);
});
