import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { forbiddenImports } from "./forbidden-imports";

const DOMAIN_DIR = fileURLToPath(
  new URL("../../../src/domain/", import.meta.url),
);

describe("Pureza de src/domain (ARCHITECTURE §4, C-04)", () => {
  it("TP-11 detecta importaciones no relativas y admite las de ./", () => {
    const source = [
      'import "server-only";',
      'import { cookies } from "next/headers";',
      "import { z } from 'zod';",
      'import type { TicketStatus } from "./enums";',
      'export { CATEGORY_CODES } from "./categories";',
      'const lazy = await import("node:fs");',
    ].join("\n");

    expect(forbiddenImports(source)).toEqual([
      "server-only",
      "next/headers",
      "zod",
      "node:fs",
    ]);
  });

  it("TP-11 ningún módulo de src/domain importa nada fuera de src/domain", () => {
    const files = readdirSync(DOMAIN_DIR).filter((name) =>
      name.endsWith(".ts"),
    );
    expect(files.length).toBeGreaterThan(0);

    for (const name of files) {
      const source = readFileSync(join(DOMAIN_DIR, name), "utf8");
      expect({ file: name, imports: forbiddenImports(source) }).toEqual({
        file: name,
        imports: [],
      });
    }
  });
});
