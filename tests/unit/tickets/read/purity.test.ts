import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(process.cwd(), "src", "server", "tickets", "read");
const FORBIDDEN = [
  /from ["']next(\/[^"']*)?["']/,
  /from ["']server-only["']/,
  /import ["']server-only["']/,
  /system-client/,
  /SECRET_KEY|SUPABASE_SECRET|secretKey/,
];

describe("Pureza del módulo de lecturas", () => {
  const files = readdirSync(DIR).filter((name) => name.endsWith(".ts"));

  it("AT-31 existen los ficheros base del módulo", () => {
    expect(files).toEqual(
      expect.arrayContaining(["errors.ts", "mappers.ts", "types.ts"]),
    );
  });

  it("AT-31 ningún fichero importa Next, server-only, el cliente de sistema ni la clave secreta", () => {
    for (const name of files) {
      const text = readFileSync(join(DIR, name), "utf8");
      for (const pattern of FORBIDDEN) {
        expect(text, `${name} ${pattern}`).not.toMatch(pattern);
      }
    }
  });
});
