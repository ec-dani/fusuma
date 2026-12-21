import { describe, expect, it } from "vitest";
import { CATEGORY_CODES } from "../../../src/domain/categories";
import { createFakeClassifier } from "../../../src/server/classifier/fake";
import { CONTEXT } from "./retry-helpers";

const classify = (subject: string) =>
  createFakeClassifier().classify({ subject, body: "Cuerpo" }, CONTEXT);

describe("Clasificador falso: clasificación por defecto", () => {
  it("TP-23 sin programar devuelve una clasificación válida con confianza 0,95", async () => {
    const result = await classify("Quiero cambiar una reserva");

    expect(result).toEqual({
      ok: true,
      category: expect.any(String),
      confidence: 0.95,
      reason: expect.any(String),
      modelId: "fake/classifier",
      promptVersion: "fake",
      attempts: 1,
      latencyMs: 0,
      usage: { inputTokens: null, outputTokens: null },
    });
    if (!result.ok) throw new Error("se esperaba un acierto");
    expect(CATEGORY_CODES).toContain(result.category);
    expect(result.reason.length).toBeGreaterThanOrEqual(10);
    expect(result.reason.length).toBeLessThanOrEqual(300);
  });

  it("TP-23 la categoría por defecto depende solo del asunto y se reparte entre las cuatro", async () => {
    const subjects = ["a", "b", "c", "d", "e", "Factura", "Acceso al portal"];
    const first = await Promise.all(subjects.map(classify));
    const second = await Promise.all(subjects.map(classify));

    expect(second).toEqual(first);
    const categories = new Set(
      first.map((result) => (result.ok ? result.category : null)),
    );
    expect(categories.size).toBeGreaterThanOrEqual(4);
  });
});
