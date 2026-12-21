import { describe, expect, expectTypeOf, it } from "vitest";
import type { CategoryCode } from "../../../src/domain/categories";
import {
  isClassificationSuccess,
  type ClassificationFailure,
  type ClassificationResult,
  type ClassificationSuccess,
  type Classifier,
  type ClassifierErrorCode,
  type ClassifierInput,
  type ClassifyContext,
  type TokenUsage,
} from "../../../src/server/classifier/contract";

const usage: TokenUsage = { inputTokens: 120, outputTokens: 40 };

const success: ClassificationResult = {
  ok: true,
  category: "reservas",
  confidence: 0.92,
  reason: "El cliente pide cambiar la fecha de su reserva.",
  modelId: "creador/modelo",
  promptVersion: "clasificador-v1",
  attempts: 1,
  latencyMs: 850,
  usage,
};

const failure: ClassificationResult = {
  ok: false,
  error: "rate_limited",
  attempts: 3,
  latencyMs: 5200,
  usage: { inputTokens: null, outputTokens: null },
  retryAfterMs: 2000,
};

describe("Contrato del clasificador: resultados e interfaz (C-06, AI_SPECIFICATION §1.1)", () => {
  it("TP-22 isClassificationSuccess distingue éxito y error por ok", () => {
    expect(isClassificationSuccess(success)).toBe(true);
    expect(isClassificationSuccess(failure)).toBe(false);

    if (isClassificationSuccess(success)) {
      expectTypeOf(success).toEqualTypeOf<ClassificationSuccess>();
    }
    if (!isClassificationSuccess(failure)) {
      expectTypeOf(failure).toEqualTypeOf<ClassificationFailure>();
    }
  });

  it("TP-22 la forma de los resultados, el consumo y el contexto es la de §1.1", () => {
    expectTypeOf<ClassificationSuccess>().toEqualTypeOf<{
      ok: true;
      category: CategoryCode;
      confidence: number;
      reason: string;
      modelId: string;
      promptVersion: string;
      attempts: number;
      latencyMs: number;
      usage: TokenUsage;
    }>();
    expectTypeOf<ClassificationFailure>().toEqualTypeOf<{
      ok: false;
      error: ClassifierErrorCode;
      attempts: number;
      latencyMs: number;
      usage: TokenUsage;
      retryAfterMs: number | null;
    }>();
    expectTypeOf<TokenUsage>().toEqualTypeOf<{
      inputTokens: number | null;
      outputTokens: number | null;
    }>();
    expectTypeOf<ClassifyContext>().toEqualTypeOf<{
      ticketId: string | null;
    }>();
    expectTypeOf<ClassificationResult>().toEqualTypeOf<
      ClassificationSuccess | ClassificationFailure
    >();
  });

  it("TP-22 Classifier.classify recibe entrada y contexto y devuelve una promesa de resultado", async () => {
    expectTypeOf<Classifier["classify"]>().toEqualTypeOf<
      (
        input: ClassifierInput,
        context: ClassifyContext,
      ) => Promise<ClassificationResult>
    >();

    const echo: Classifier = { classify: async () => success };
    const result = await echo.classify(
      { subject: "a", body: "b" },
      { ticketId: null },
    );
    expect(result).toBe(success);
  });
});
