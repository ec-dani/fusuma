import { describe, expect, it } from "vitest";
import { z } from "zod";
import { CATEGORY_CODES } from "../../../src/domain/categories";
import { classifierOutputSchema } from "../../../src/server/classifier/schema";

const valid = {
  motivo: "El cliente pide cambiar la fecha de su reserva.",
  categoria: "reservas",
  confianza: 0.9,
};

describe("Esquema de salida del clasificador: forma (AI_SPECIFICATION §4)", () => {
  it("AT-08 tiene motivo, categoria y confianza en ese orden, obligatorios y sin propiedades extra", () => {
    const json = z.toJSONSchema(classifierOutputSchema) as unknown as {
      properties: Record<string, unknown>;
      required: string[];
      additionalProperties: boolean;
    };

    expect(Object.keys(json.properties)).toEqual([
      "motivo",
      "categoria",
      "confianza",
    ]);
    expect([...json.required].sort()).toEqual([
      "categoria",
      "confianza",
      "motivo",
    ]);
    expect(json.additionalProperties).toBe(false);
  });

  it("AT-08 el enumerado de categoria es el de CATEGORY_CODES y rechaza otros valores", () => {
    const json = z.toJSONSchema(classifierOutputSchema) as unknown as {
      properties: { categoria: { enum: string[] } };
    };
    expect(json.properties.categoria.enum).toEqual([...CATEGORY_CODES]);

    for (const categoria of CATEGORY_CODES) {
      expect(
        classifierOutputSchema.safeParse({ ...valid, categoria }).success,
      ).toBe(true);
    }
    for (const categoria of ["otros", "Reservas", "", null]) {
      expect(
        classifierOutputSchema.safeParse({ ...valid, categoria }).success,
      ).toBe(false);
    }
  });
});
