import { describe, expect, it } from "vitest";
import config from "../../vitest.config";

type ProjectTestConfig = {
  name?: string;
  include?: string[];
  exclude?: string[];
  allowOnly?: boolean;
  retry?: number;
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

    const page = await import("@/app/page");

    expect(typeof page.default).toBe("function");
  });
});
