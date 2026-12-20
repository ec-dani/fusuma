import { describe, expect, it } from "vitest";

describe("Infraestructura de pruebas, nivel U", () => {
  it("TP-20 el proyecto unit de Vitest ejecuta pruebas", () => {
    // Dado el proyecto unit, cuando se ejecuta, entonces una aserción trivial pasa.
    expect(1 + 1).toBe(2);
  });
});
