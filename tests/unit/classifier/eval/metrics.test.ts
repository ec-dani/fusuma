import { describe, expect, it } from "vitest";
import { computeMetrics } from "../../../../src/server/classifier/eval/metrics";
import { failure, outcome, success } from "./helpers";

const OPTIONS = { lowConfidenceThreshold: 0.7 };

describe("computeMetrics: acierto y matriz", () => {
  it("AT-38 el acierto es un porcentaje con dos decimales y un error cuenta como no acertado", () => {
    const metrics = computeMetrics(
      [
        outcome("A", "reservas", success("reservas")),
        outcome("B", "reservas", success("reservas")),
        outcome("C", "acceso", success("facturacion")),
        outcome("D", "acceso", failure("timeout")),
      ],
      OPTIONS,
    );

    expect(metrics.total).toBe(4);
    expect(metrics.correct).toBe(2);
    expect(metrics.accuracy).toBe(50);
    const thirtyTwo = computeMetrics(
      Array.from({ length: 32 }, (_, index) =>
        outcome(
          `S${index}`,
          "reservas",
          success(index < 29 ? "reservas" : "acceso"),
        ),
      ),
      OPTIONS,
    );
    expect(thirtyTwo.accuracy).toBe(90.63);
  });

  it("AT-38 la matriz tiene una fila por categoría esperada y una columna por obtenida más error", () => {
    const metrics = computeMetrics(
      [
        outcome("A", "reservas", success("reservas")),
        outcome("B", "acceso", success("facturacion")),
        outcome("C", "acceso", failure("refused")),
      ],
      OPTIONS,
    );

    expect(metrics.confusion.reservas).toEqual({
      reservas: 1,
      facturacion: 0,
      incidencias: 0,
      acceso: 0,
      error: 0,
    });
    expect(metrics.confusion.acceso).toEqual({
      reservas: 0,
      facturacion: 1,
      incidencias: 0,
      acceso: 0,
      error: 1,
    });
    expect(Object.keys(metrics.confusion).sort()).toEqual([
      "acceso",
      "facturacion",
      "incidencias",
      "reservas",
    ]);
  });

  it("AT-38 la lista de fallos da id, esperada y obtenida o código de error, sin texto", () => {
    const metrics = computeMetrics(
      [
        outcome("A", "reservas", success("reservas")),
        outcome("B", "acceso", success("facturacion")),
        outcome("C", "acceso", failure("refused")),
      ],
      OPTIONS,
    );

    expect(metrics.failures).toEqual([
      { id: "B", expected: "acceso", got: "facturacion" },
      { id: "C", expected: "acceso", got: "refused" },
    ]);
  });
});

describe("computeMetrics: señalados, inválidas y reintentos", () => {
  it("AT-38 señalados es 100 · señalados / éxitos con un decimal y una confianza igual al umbral no se señala", () => {
    const outcomes = [
      ...Array.from({ length: 3 }, (_, index) =>
        outcome(
          `L${index}`,
          "reservas",
          success("reservas", { confidence: 0.69 }),
        ),
      ),
      outcome("E", "reservas", success("reservas", { confidence: 0.7 })),
      ...Array.from({ length: 16 }, (_, index) =>
        outcome(
          `H${index}`,
          "reservas",
          success("reservas", { confidence: 0.95 }),
        ),
      ),
      outcome("F", "reservas", failure("timeout")),
    ];

    const metrics = computeMetrics(outcomes, OPTIONS);

    expect(metrics.successes).toBe(20);
    expect(metrics.flagged).toEqual({ count: 3, percent: 15 });
  });

  it("AT-38 sin éxitos los señalados son 0", () => {
    const metrics = computeMetrics(
      [outcome("A", "reservas", failure("timeout"))],
      OPTIONS,
    );

    expect(metrics.flagged).toEqual({ count: 0, percent: 0 });
  });

  it("AT-38 cuenta las salidas inválidas, los reintentos y los errores por código", () => {
    const metrics = computeMetrics(
      [
        outcome("A", "reservas", success("reservas", { attempts: 1 })),
        outcome("B", "reservas", success("reservas", { attempts: 3 })),
        outcome("C", "reservas", failure("invalid_output", { attempts: 3 })),
        outcome("D", "reservas", failure("invalid_output", { attempts: 3 })),
        outcome("E", "reservas", failure("refused", { attempts: 1 })),
      ],
      OPTIONS,
    );

    expect(metrics.invalidOutputs).toBe(2);
    expect(metrics.retries).toBe(0 + 2 + 2 + 2 + 0);
    expect(metrics.errorCounts).toEqual({ invalid_output: 2, refused: 1 });
  });
});

describe("computeMetrics: latencias", () => {
  const withLatencies = (values: number[]) =>
    values.map((latencyMs, index) =>
      outcome(`A${index}`, "reservas", success("reservas", { latencyMs })),
    );

  it("AT-38 p50 y p95 por rango más cercano, de 1 a 20 ms: 10 y 19", () => {
    const shuffled = Array.from({ length: 20 }, (_, index) => 20 - index);

    const { latency } = computeMetrics(withLatencies(shuffled), OPTIONS);

    expect(latency).toEqual({ p50: 10, p95: 19 });
  });

  it("AT-38 con un solo éxito ambos percentiles son esa latencia", () => {
    const { latency } = computeMetrics(withLatencies([42]), OPTIONS);

    expect(latency).toEqual({ p50: 42, p95: 42 });
  });

  it("AT-38 con siete éxitos p50 es el cuarto y p95 el séptimo", () => {
    const { latency } = computeMetrics(
      withLatencies([70, 10, 30, 20, 60, 40, 50]),
      OPTIONS,
    );

    expect(latency).toEqual({ p50: 40, p95: 70 });
  });

  it("AT-38 las latencias de los errores no cuentan y sin éxitos son null", () => {
    const metrics = computeMetrics(
      [outcome("A", "reservas", failure("timeout", { latencyMs: 9999 }))],
      OPTIONS,
    );

    expect(metrics.latency).toEqual({ p50: null, p95: null });
  });
});

describe("computeMetrics: tokens y coste", () => {
  const outcomes = [
    outcome(
      "A",
      "reservas",
      success("reservas", { usage: { inputTokens: 1000, outputTokens: 200 } }),
    ),
    outcome(
      "B",
      "reservas",
      success("reservas", { usage: { inputTokens: 3000, outputTokens: 400 } }),
    ),
    outcome(
      "C",
      "reservas",
      success("reservas", { usage: { inputTokens: null, outputTokens: null } }),
    ),
  ];

  it("AT-38 suma los tokens informados y cuenta los resultados que no los informaron", () => {
    const metrics = computeMetrics(outcomes, OPTIONS);

    expect(metrics.tokens).toEqual({ input: 4000, output: 600, missing: 1 });
    expect(metrics.costUsd).toBeNull();
  });

  it("AT-38 con los dos precios por millón de tokens da el coste estimado", () => {
    const metrics = computeMetrics(outcomes, {
      ...OPTIONS,
      priceInPerMillion: 1,
      priceOutPerMillion: 5,
    });

    expect(metrics.costUsd).toBeCloseTo((4000 * 1 + 600 * 5) / 1_000_000, 10);
  });

  it("AT-38 si falta uno de los precios no calcula el coste", () => {
    const metrics = computeMetrics(outcomes, {
      ...OPTIONS,
      priceInPerMillion: 1,
    });

    expect(metrics.costUsd).toBeNull();
  });
});
