import { describe, expect, expectTypeOf, it } from "vitest";
import {
  CLASSIFIER_ERROR_CODES,
  isRetryableError,
  stopsBatch,
  type ClassifierErrorCode,
} from "../../../src/server/classifier/contract";

describe("Contrato del clasificador: códigos de error (C-06, AI_SPECIFICATION §7)", () => {
  it("TP-22 los códigos son los seis de §7, en su orden", () => {
    expect(CLASSIFIER_ERROR_CODES).toEqual([
      "invalid_output",
      "timeout",
      "rate_limited",
      "provider_error",
      "refused",
      "config_error",
    ]);
    expectTypeOf<ClassifierErrorCode>().toEqualTypeOf<
      | "invalid_output"
      | "timeout"
      | "rate_limited"
      | "provider_error"
      | "refused"
      | "config_error"
    >();
  });

  it("TP-22 se reintentan invalid_output, timeout, rate_limited y provider_error; no refused ni config_error", () => {
    const retryable = CLASSIFIER_ERROR_CODES.filter(isRetryableError);
    expect(retryable).toEqual([
      "invalid_output",
      "timeout",
      "rate_limited",
      "provider_error",
    ]);
  });

  it("TP-22 solo config_error detiene el lote", () => {
    expect(CLASSIFIER_ERROR_CODES.filter(stopsBatch)).toEqual(["config_error"]);
  });
});
