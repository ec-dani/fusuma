import { describe, expect, expectTypeOf, it } from "vitest";
import type { ClassificationSuccess } from "../../../src/server/classifier/contract";
import { parseClassifierOutput } from "../../../src/server/classifier/schema";

const SENTINEL = "SENTINEL-respuesta-del-modelo";

describe("parseClassifierOutput (C-06, RN-09)", () => {
  it("AT-07 entrega la respuesta normalizada con los nombres del contrato", () => {
    const result = parseClassifierOutput({
      motivo: "  Pregunta por una factura duplicada.  ",
      categoria: "facturacion",
      confianza: 0.8234,
    });

    expect(result).toEqual({
      ok: true,
      value: {
        reason: "Pregunta por una factura duplicada.",
        category: "facturacion",
        confidence: 0.823,
      },
    });
  });

  // La aserción de tipo la comprueba `npm run typecheck`; en ejecución solo fija la forma.
  it("AT-07 el valor entregado encaja en los campos de ClassificationSuccess", () => {
    const result = parseClassifierOutput({});
    if (result.ok) {
      expectTypeOf(result.value).toExtend<
        Pick<ClassificationSuccess, "reason" | "category" | "confidence">
      >();
    }
    expectTypeOf(result).toExtend<{ ok: boolean }>();
  });

  it("AT-08 una respuesta inválida da exactamente { ok: false }, sin rastro de su contenido", () => {
    const invalid = [
      { motivo: SENTINEL, categoria: "otros", confianza: 1.4 },
      {
        motivo: SENTINEL,
        categoria: "acceso",
        confianza: 0.8,
        extra: SENTINEL,
      },
      { motivo: "corto", categoria: SENTINEL, confianza: SENTINEL },
    ];

    for (const raw of invalid) {
      const result = parseClassifierOutput(raw);
      expect(result).toEqual({ ok: false });
      expect(JSON.stringify(result)).not.toContain(SENTINEL);
    }
  });

  it("AT-08 no lanza ante entradas de cualquier forma realista", () => {
    const inputs: unknown[] = [
      undefined,
      null,
      SENTINEL,
      5,
      [],
      [SENTINEL],
      Object.create(null),
      { motivo: BigInt(10) },
    ];

    for (const raw of inputs) {
      expect(parseClassifierOutput(raw)).toEqual({ ok: false });
    }
  });

  it("AT-08 no lanza ni expone el texto de la excepción con un objeto hostil", () => {
    const withThrowingGetter = {
      get motivo(): string {
        throw new Error(SENTINEL);
      },
      categoria: "acceso",
      confianza: 0.8,
    };
    const hostileProxy = new Proxy(
      {},
      {
        get() {
          throw new Error(SENTINEL);
        },
        ownKeys() {
          throw new Error(SENTINEL);
        },
      },
    );

    for (const raw of [withThrowingGetter, hostileProxy]) {
      const result = parseClassifierOutput(raw);
      expect(result).toEqual({ ok: false });
      expect(JSON.stringify(result)).not.toContain(SENTINEL);
    }
  });
});
