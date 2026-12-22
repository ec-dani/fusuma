import { describe, expect, it } from "vitest";

import { formatConfidence } from "@/domain/format";

// Confianza del modelo en el detalle del ticket (T6-06, CA-3, DD-7, DA-3): dos decimales con coma.
describe("formatConfidence", () => {
  it("AT-22 formatConfidence muestra dos decimales con coma", () => {
    expect(formatConfidence(0.92)).toBe("0,92");
    expect(formatConfidence(0.7)).toBe("0,70");
    expect(formatConfidence(1)).toBe("1,00");
    expect(formatConfidence(0)).toBe("0,00");
  });

  it("AT-22 formatConfidence redondea 0,823 a 0,82 y 0,695 a 0,70 (límite de DA-3)", () => {
    expect(formatConfidence(0.823)).toBe("0,82");
    expect(formatConfidence(0.695)).toBe("0,70");
  });

  it("AT-22 formatConfidence rechaza con un guion lo que no es un número finito", () => {
    expect(formatConfidence(Number.NaN)).toBe("—");
    expect(formatConfidence(Number.POSITIVE_INFINITY)).toBe("—");
  });
});
