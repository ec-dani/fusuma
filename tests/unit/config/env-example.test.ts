import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

// Las diez variables de ARCHITECTURE §7.
const ARCHITECTURE_VARIABLES = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "AI_GATEWAY_API_KEY",
  "CLASSIFIER_MODE",
  "CLASSIFIER_MODEL",
  "CLASSIFIER_REASONING",
  "CLASSIFIER_CONCURRENCY",
  "LOW_CONFIDENCE_THRESHOLD",
  "DEMO_PASSWORD",
];

const declarations = readFileSync(
  resolve(process.cwd(), ".env.example"),
  "utf8",
)
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line !== "" && !line.startsWith("#"));

describe(".env.example", () => {
  it("TP-21 declara exactamente las diez variables de ARCHITECTURE §7", () => {
    const names = declarations.map((line) => line.split("=")[0]);
    expect([...names].sort()).toEqual([...ARCHITECTURE_VARIABLES].sort());
  });

  it("TP-21 cada línea tiene la forma NOMBRE= sin valor", () => {
    for (const line of declarations) {
      expect(line).toMatch(/^[A-Z][A-Z0-9_]*=$/);
    }
  });

  it("TP-21 solo las dos variables públicas de Supabase llevan NEXT_PUBLIC_", () => {
    const publicNames = declarations
      .map((line) => line.split("=")[0])
      .filter((name) => name.startsWith("NEXT_PUBLIC_"));
    expect(publicNames.sort()).toEqual([
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      "NEXT_PUBLIC_SUPABASE_URL",
    ]);
  });
});
