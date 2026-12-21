import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { loadEmailPool } from "@/server/tickets/email-pool";

// SHA-256 de la copia original de data/emails.json (T1-02), con finales de línea LF.
// Coincide con el del fichero que subió Dani al proyecto (DA-1 de T1-10).
const ORIGINAL_SHA256 =
  "3d27c17cc00197ef8eff8fb89edf0516ffa8df8c6c19e55809f472dd731a086b";

describe("data/emails.json", () => {
  it("TP-07 es idéntico al original (mismo SHA-256)", () => {
    const bytes = readFileSync(resolve(process.cwd(), "data/emails.json"));
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(
      ORIGINAL_SHA256,
    );
  });
});

describe("loadEmailPool", () => {
  it("TP-07 devuelve los 50 correos validados, con ids MAIL-001 a MAIL-050 únicos", () => {
    const pool = loadEmailPool();
    const expectedIds = Array.from(
      { length: 50 },
      (_, index) => `MAIL-${String(index + 1).padStart(3, "0")}`,
    );
    expect(pool.map((email) => email.id)).toEqual(expectedIds);
  });

  it("TP-07 cada correo conserva el original sin tocar", () => {
    const original: unknown = JSON.parse(
      readFileSync(resolve(process.cwd(), "data/emails.json"), "utf8"),
    );
    expect(loadEmailPool()).toEqual(original);
  });

  it("TP-07 importa el JSON de forma estática, sin leer ficheros ni usar Next ni la base de datos", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/server/tickets/email-pool.ts"),
      "utf8",
    );
    expect(source).toMatch(
      /import\s+\w+\s+from\s+["'][^"']*data\/emails\.json["']/,
    );
    expect(source).not.toMatch(/node:fs|from\s+["']fs["']|readFile|require\(/);
    expect(source).not.toMatch(/from\s+["']next(\/[^"']*)?["']/);
    expect(source).not.toMatch(/supabase|server-only/);
  });
});
