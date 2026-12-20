import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import {
  CATEGORY_CODES,
  CATEGORY_NAMES,
  type CategoryCode,
} from "@/domain/categories";

// Códigos y nombres de DOMAIN_MODEL §2, en su orden.
describe("Categorías del dominio (DOMAIN_MODEL §2)", () => {
  it("TP-11 los códigos son los cuatro de DOMAIN_MODEL §2, en orden", () => {
    expect(CATEGORY_CODES).toEqual([
      "reservas",
      "facturacion",
      "incidencias",
      "acceso",
    ]);
    expectTypeOf<CategoryCode>().toEqualTypeOf<
      "reservas" | "facturacion" | "incidencias" | "acceso"
    >();
  });

  it("TP-11 z.enum acepta los cuatro códigos y rechaza otros", () => {
    const schema = z.enum(CATEGORY_CODES);

    expect(schema.options).toEqual([...CATEGORY_CODES]);
    for (const code of CATEGORY_CODES) {
      expect(schema.safeParse(code).success).toBe(true);
    }
    expect(schema.safeParse("otros").success).toBe(false);
    expect(schema.safeParse("Reservas").success).toBe(false);
  });

  it("TP-11 cada código tiene el nombre de DOMAIN_MODEL §2", () => {
    expect(CATEGORY_NAMES).toEqual({
      reservas: "Reservas y modificaciones",
      facturacion: "Facturación y pagos",
      incidencias: "Incidencias en destino",
      acceso: "Acceso y soporte técnico",
    });
  });
});
