import { describe, expect, it } from "vitest";
import {
  evaluatePoolCriterion,
  evaluateSyntheticCriterion,
} from "../../../../src/server/classifier/eval/criteria";
import { computeMetrics } from "../../../../src/server/classifier/eval/metrics";
import {
  renderReport,
  type ReportInput,
} from "../../../../src/server/classifier/eval/report";
import type { EvalOutcome } from "../../../../src/server/classifier/eval/types";
import { failure, outcome, success } from "./helpers";

const IDENTITY = {
  modelId: "openai/gpt-prueba",
  promptVersion: "clasificador-v1",
};
const OPTIONS = { lowConfidenceThreshold: 0.7 };

function syntheticOutcomes(): EvalOutcome[] {
  return Array.from({ length: 32 }, (_, index) =>
    outcome(
      `SYN-${index + 1}`,
      "acceso",
      success(index === 0 ? "reservas" : "acceso", {
        confidence: index < 3 ? 0.5 : 0.95,
        latencyMs: 100 + index,
        attempts: index === 1 ? 2 : 1,
        reason: "MOTIVO-SECRETO-DEL-MODELO",
        usage: { inputTokens: 1000, outputTokens: 100 },
      }),
      index >= 29 ? "injection" : "clear",
    ),
  );
}

function render(overrides: Partial<ReportInput> = {}) {
  const outcomes = syntheticOutcomes();
  return renderReport({
    set: "synthetic",
    ...IDENTITY,
    lowConfidenceThreshold: 0.7,
    metrics: computeMetrics(outcomes, OPTIONS),
    criterion: evaluateSyntheticCriterion(outcomes, 32),
    warnings: {},
    interrupted: false,
    unclassified: 0,
    ...overrides,
  } as ReportInput);
}

describe("renderReport", () => {
  it("AT-38 el informe sintético da acierto, señalados, reintentos, latencias, tokens y veredicto", () => {
    const text = render();

    expect(text).toContain("conjunto: synthetic");
    expect(text).toContain("modelo: openai/gpt-prueba");
    expect(text).toContain("prompt: clasificador-v1");
    expect(text).toContain("Casos: 32 · acertados: 31 · acierto: 96,88 %");
    expect(text).toContain("Señalados (confianza < 0,7): 3 de 32 (9,4 %)");
    expect(text).toContain("Salidas inválidas: 0 · reintentos: 1");
    expect(text).toMatch(/Latencia p50: \d+ ms · p95: \d+ ms/);
    expect(text).toContain("Avisos del SDK: ninguno");
    expect(text).toContain(
      "Tokens: entrada 32000 · salida 3200 · sin informar 0",
    );
    expect(text).toContain("Inyecciones: 3 de 3");
    expect(text).toContain("Criterio: CUMPLE");
    expect(text).toContain("SYN-1: esperada acceso, obtenida reservas");
  });

  it("AT-38 incluye la matriz de confusión con la columna error", () => {
    const text = render();

    expect(text).toContain("Matriz de confusión");
    expect(text).toMatch(
      /esperada\s+reservas\s+facturacion\s+incidencias\s+acceso\s+error/,
    );
    expect(text).toMatch(/acceso\s+1\s+0\s+0\s+31\s+0/);
  });

  it("AT-38 sin precios dice que no calculó el coste y con ellos da la cifra", () => {
    expect(render()).toContain("Coste: no calculado");

    const outcomes = syntheticOutcomes();
    const text = render({
      metrics: computeMetrics(outcomes, {
        ...OPTIONS,
        priceInPerMillion: 1,
        priceOutPerMillion: 5,
      }),
    });

    expect(text).toContain("Coste estimado: 0,048 USD");
  });

  it("AT-38 el coste avisa de que es parcial cuando hay llamadas sin tokens informados", () => {
    const outcomes = syntheticOutcomes();
    outcomes[0] = outcome(
      "SYN-1",
      "acceso",
      success("acceso", { usage: { inputTokens: null, outputTokens: null } }),
      "clear",
    );

    const text = render({
      metrics: computeMetrics(outcomes, {
        ...OPTIONS,
        priceInPerMillion: 1,
        priceOutPerMillion: 5,
      }),
    });

    expect(text).toMatch(
      /Coste estimado: [\d,]+ USD \(parcial: 1 llamadas? sin tokens\)/,
    );
  });

  it("AT-38 los avisos del SDK salen por tipo", () => {
    const text = render({ warnings: { other: 2, unsupported: 1 } });

    expect(text).toContain("Avisos del SDK: other 2, unsupported 1");
  });

  it("AT-38 una ejecución interrumpida lo dice, cuenta los casos sin clasificar y no cumple", () => {
    const outcomes = [
      outcome("SYN-1", "acceso", success("acceso"), "clear"),
      outcome("SYN-2", "acceso", failure("config_error"), "clear"),
    ];

    const text = render({
      metrics: computeMetrics(outcomes, OPTIONS),
      criterion: evaluateSyntheticCriterion(outcomes, 32),
      interrupted: true,
      unclassified: 30,
    });

    expect(text).toContain(
      "Ejecución interrumpida por config_error: 30 casos sin clasificar",
    );
    expect(text).toContain("Criterio: NO CUMPLE");
    expect(text).toContain("SYN-2: esperada acceso, obtenida config_error");
  });

  it("AT-38 el texto no contiene ningún asunto, cuerpo ni motivo del modelo", () => {
    const text = render();

    expect(text).not.toContain("MOTIVO-SECRETO-DEL-MODELO");
    expect(text).not.toMatch(/Asunto|Cuerpo/);
  });

  it("AT-39 el informe del pool muestra el aciertos de 50 y el estado de MAIL-017", () => {
    const outcomes: EvalOutcome[] = Array.from({ length: 50 }, (_, index) => {
      const id = `MAIL-${String(index + 1).padStart(3, "0")}`;
      return outcome(
        id,
        "acceso",
        success(id === "MAIL-017" ? "facturacion" : "acceso"),
      );
    });

    const text = render({
      set: "pool",
      metrics: computeMetrics(outcomes, OPTIONS),
      criterion: evaluatePoolCriterion(outcomes, 50),
    });

    expect(text).toContain("conjunto: pool");
    expect(text).toContain("Aciertos: 49 de 50 (mínimo 45)");
    expect(text).toContain("MAIL-017 en acceso: no");
    expect(text).toContain("Criterio: NO CUMPLE");
  });
});
