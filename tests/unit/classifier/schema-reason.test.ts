import { describe, expect, it } from "vitest";
import { classifierOutputSchema } from "../../../src/server/classifier/schema";

const withReason = (motivo: unknown) =>
  classifierOutputSchema.safeParse({
    motivo,
    categoria: "acceso",
    confianza: 0.8,
  });

const text = (length: number) => "a".repeat(length);

describe("Esquema de salida del clasificador: motivo (AI_SPECIFICATION §4)", () => {
  it("AT-07 recorta el motivo de espacios antes de entregarlo", () => {
    expect(withReason(`  ${text(10)} \n`)).toMatchObject({
      success: true,
      data: { motivo: text(10) },
    });
  });

  it("AT-08 cuenta de 10 a 300 caracteres tras recortar", () => {
    expect(withReason(text(10)).success).toBe(true);
    expect(withReason(text(300)).success).toBe(true);
    expect(withReason(`  ${text(300)}  `).success).toBe(true);

    expect(withReason(text(9)).success).toBe(false);
    expect(withReason(`   ${text(9)}   `).success).toBe(false);
    expect(withReason(text(301)).success).toBe(false);
    expect(withReason("").success).toBe(false);
    expect(withReason("          ").success).toBe(false);
    expect(withReason(null).success).toBe(false);
  });

  it("AT-08 rechaza un campo ausente, una propiedad extra y lo que no es un objeto", () => {
    const base = { motivo: text(20), categoria: "acceso", confianza: 0.8 };
    const { motivo: _motivo, ...withoutReason } = base;
    const { categoria: _categoria, ...withoutCategory } = base;
    const { confianza: _confianza, ...withoutConfidence } = base;

    for (const value of [
      withoutReason,
      withoutCategory,
      withoutConfidence,
      { ...base, extra: "x" },
      JSON.stringify(base),
      null,
      [],
      5,
    ]) {
      expect(classifierOutputSchema.safeParse(value).success).toBe(false);
    }
  });
});
