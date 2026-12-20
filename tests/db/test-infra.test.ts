import { describe, expect, it } from "vitest";
import config from "../../vitest.config";

describe("Infraestructura de pruebas, nivel DB", () => {
  it("TP-20 el proyecto db ejecuta pruebas sin abrir conexión", ({ task }) => {
    // La conexión a Supabase local y la factoría llegan con T2-08 (C-02).
    expect(task.file.projectName).toBe("db");
  });

  it("TP-20 el proyecto db ejecuta sus ficheros en serie", () => {
    const projects = (config.test?.projects ?? []) as Array<{
      test?: { name?: string; fileParallelism?: boolean };
    }>;
    const db = projects.find((project) => project.test?.name === "db");

    // Las pruebas DB comparten una única base de datos local (DD-1 de T1-04).
    expect(db?.test?.fileParallelism).toBe(false);
  });
});
