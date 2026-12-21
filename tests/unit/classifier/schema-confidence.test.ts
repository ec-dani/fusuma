import { describe, expect, it } from "vitest";
import { classifierOutputSchema } from "../../../src/server/classifier/schema";

const withConfidence = (confianza: unknown) =>
  classifierOutputSchema.safeParse({
    motivo: "El cliente pide cambiar la fecha de su reserva.",
    categoria: "reservas",
    confianza,
  });

describe("Esquema de salida del clasificador: confianza (RF-30)", () => {
  it("AT-07 redondea la confianza a 3 decimales", () => {
    const rounded = (value: number) => {
      const result = withConfidence(value);
      return result.success ? result.data.confianza : null;
    };

    expect(rounded(0.8234)).toBe(0.823);
    expect(rounded(0.8236)).toBe(0.824);
    expect(rounded(0.9996)).toBe(1);
  });

  it("AT-08 acepta 0 y 1 sin cambio", () => {
    expect(withConfidence(0)).toMatchObject({
      success: true,
      data: { confianza: 0 },
    });
    expect(withConfidence(1)).toMatchObject({
      success: true,
      data: { confianza: 1 },
    });
  });

  it("AT-08 rechaza lo que está fuera de [0, 1] antes de redondear y lo que no es un número finito", () => {
    for (const value of [
      1.4,
      1.0004,
      -0.1,
      -0.0004,
      Number.NaN,
      Infinity,
      "0.8",
      null,
    ]) {
      expect(withConfidence(value).success).toBe(false);
    }
  });
});
