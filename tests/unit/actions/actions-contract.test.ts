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

/** Exportaciones que no son `export async function` ni `export type`: podrían quedar expuestas como acción. */
function disallowedExports(code: string): string[] {
  return [
    ...code.matchAll(/^export\s+(?!async function\b|type\b)[^\n]*/gm),
  ].map((match) => match[0]);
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
      expect(code, file).toMatch(/^export async function /m);
      expect(disallowedExports(code), file).toEqual([]);
    }
  });

  it("TP-10 el contrato detecta export con llaves, por defecto, de reexportación, constantes y funciones síncronas", () => {
    for (const code of [
      "export { helper };",
      "export default function () {}",
      'export * from "./otro";',
      "export const LIMIT = 3;",
      "export function sync() {}",
      "export class Algo {}",
    ]) {
      expect(disallowedExports(code), code).toHaveLength(1);
    }
    expect(
      disallowedExports(
        "export async function ok() {}\nexport type Estado = string;",
      ),
    ).toEqual([]);
  });
});
