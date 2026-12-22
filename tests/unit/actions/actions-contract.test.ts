import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Contrato de los ficheros de acciones de usuario (T3-10, T3-11, T5-05; SEC-07): solo el alta
// importa el cliente de sistema, y un fichero `"use server"` solo exporta funciones asíncronas.
const DIR = join(process.cwd(), "src", "server", "actions");
const FILES = [
  "move-ticket.ts",
  "correct-category.ts",
  "create-manual-ticket.ts",
] as const;

function source(file: string): string {
  return readFileSync(join(DIR, file), "utf8");
}

describe("ficheros de acciones de usuario", () => {
  it("TP-10 solo create-manual-ticket.ts importa el cliente de sistema", () => {
    const importing = FILES.filter((file) =>
      /from\s+["'][^"']*system-client["']/.test(source(file)),
    );
    expect(importing).toEqual(["create-manual-ticket.ts"]);
    // El ayudante común de las acciones de comando tampoco lo usa.
    expect(source("command.ts")).not.toMatch(/system-client/);
  });

  it("TP-10 los tres ficheros de acciones empiezan con use server y solo exportan funciones asíncronas", () => {
    for (const file of FILES) {
      const code = source(file);
      expect(code.startsWith('"use server";'), file).toBe(true);
      const exports = [
        ...code.matchAll(/^export\s+(?!type\b)(\w+(?:\s+\w+)?)/gm),
      ].map((match) => match[1]);
      expect(exports.length, file).toBeGreaterThan(0);
      for (const kind of exports) {
        expect(kind, file).toMatch(/^async function/);
      }
    }
  });
});
