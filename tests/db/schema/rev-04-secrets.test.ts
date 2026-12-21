import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

// Las rutas se resuelven desde este fichero, no desde el directorio de trabajo (CA-18).
const ROOT = join(import.meta.dirname, "..", "..", "..");

function git(args: string[]): string {
  const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  assert.equal(result.status, 0, `git ${args.join(" ")}: ${result.stderr}`);
  return result.stdout;
}

test("REV-04 ningún fichero versionado contiene claves y solo .env.example es un .env*", () => {
  const files = git(["ls-files"]).split(/\r?\n/).filter(Boolean);
  const envFiles = files.filter((file) => /(^|\/)\.env/.test(file));
  assert.deepEqual(envFiles, [".env.example"]);

  // Los .env* que no se versionan quedan fuera por .gitignore, no por omisión de esta prueba.
  const ignored = spawnSync("git", ["check-ignore", ".env.local", ".env"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.equal(
    ignored.status,
    0,
    ".env y .env.local deben estar en .gitignore",
  );

  const keyPattern =
    /sb_(secret|publishable)_[A-Za-z0-9_-]{8,}|eyJ[A-Za-z0-9_-]{20,}/;
  const offenders = files.filter((file) => {
    if (/\.(png|ico|jpe?g|webp|woff2?|lock)$/.test(file)) return false;
    if (file === "package-lock.json") return false;
    return keyPattern.test(readFileSync(join(ROOT, file), "utf8"));
  });
  assert.deepEqual(offenders, []);
});
