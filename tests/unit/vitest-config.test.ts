import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import config from "../../vitest.config";

type ProjectTestConfig = {
  name?: string;
  include?: string[];
  exclude?: string[];
  allowOnly?: boolean;
  retry?: number;
  fileParallelism?: boolean;
};

function projectConfig(name: string): ProjectTestConfig {
  const projects = (config.test?.projects ?? []) as Array<{
    test?: ProjectTestConfig;
  }>;
  const project = projects.find((candidate) => candidate.test?.name === name);
  if (!project?.test) {
    throw new Error(`No existe el proyecto ${name} en vitest.config.ts`);
  }
  return project.test;
}

describe("Configuración de Vitest, proyecto unit", () => {
  it("TP-20 unit solo recoge *.test.ts dentro de tests/unit", () => {
    const { include } = projectConfig("unit");

    expect(include).toBeDefined();
    expect(include!.length).toBeGreaterThan(0);
    for (const pattern of include!) {
      expect(pattern.startsWith("tests/unit/")).toBe(true);
      expect(pattern.endsWith(".test.ts")).toBe(true);
    }
  });

  it("TP-20 unit excluye los worktrees de .worktrees/", () => {
    expect(projectConfig("unit").exclude).toContain("**/.worktrees/**");
  });

  it("TP-20 unit rechaza .only y no reintenta", () => {
    const unit = projectConfig("unit");

    expect(unit.allowOnly).toBe(false);
    expect(unit.retry).toBe(0);
  });

  it("TP-20 Vitest resuelve el alias @/ del tsconfig", async () => {
    expect(config.resolve?.tsconfigPaths).toBe(true);

    // Un módulo de `src/app` sin `server-only`: la página `/` ya importa módulos de servidor (T6-01).
    const page = await import("@/app/not-found");

    expect(typeof page.default).toBe("function");
  });
});

describe("Configuración de Vitest, proyecto db", () => {
  it("TP-20 db solo recoge *.test.ts dentro de tests/db", () => {
    const { include } = projectConfig("db");

    expect(include).toBeDefined();
    expect(include!.length).toBeGreaterThan(0);
    for (const pattern of include!) {
      expect(pattern.startsWith("tests/db/")).toBe(true);
      expect(pattern.endsWith(".test.ts")).toBe(true);
    }
  });

  it("TP-20 db excluye los worktrees de .worktrees/", () => {
    expect(projectConfig("db").exclude).toContain("**/.worktrees/**");
  });

  it("AT-41 el proyecto db recoge las pruebas migradas de tests/db/schema", () => {
    const { exclude } = projectConfig("db");

    // Ya no se excluye el directorio entero: solo lo que aún no se ha migrado (P5 y P6 de T2-07).
    expect(exclude).not.toContain("tests/db/schema/**");
    for (const pattern of exclude ?? []) {
      expect(pattern).not.toMatch(/at-41|tp-04/);
    }
  });

  it("AT-41 ninguna prueba de tests/db importa node:test ni stack.ts y no queda exclusión", () => {
    const { exclude } = projectConfig("db");
    expect(exclude).toEqual(["**/node_modules/**", "**/.worktrees/**"]);

    const stack: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.name.endsWith(".ts")) {
          const code = readFileSync(path, "utf8");
          if (/node:test|\/stack(\.ts)?["']/.test(code)) stack.push(path);
        }
      }
    };
    walk("tests/db");
    expect(stack).toEqual([]);
  });

  it("TP-20 db ejecuta los ficheros en serie, rechaza .only y no reintenta", () => {
    const db = projectConfig("db");

    expect(db.fileParallelism).toBe(false);
    expect(db.allowOnly).toBe(false);
    expect(db.retry).toBe(0);
  });
});
