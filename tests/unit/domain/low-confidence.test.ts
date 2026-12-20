import { describe, expect, it } from "vitest";
import {
  isLowConfidence,
  type LowConfidenceInput,
} from "@/domain/low-confidence";

const THRESHOLD = 0.7;
const REVIEWED_AT = "2026-12-20T10:00:00Z";

function llmTicket(
  modelConfidence: number | null,
  reviewedAt: string | null = null,
): LowConfidenceInput {
  return { classificationSource: "llm", modelConfidence, reviewedAt };
}

describe("Baja confianza (INV-10, RF-31)", () => {
  it("TP-11 LLM sin revisar con 0,69 es baja confianza", () => {
    expect(isLowConfidence(llmTicket(0.69), THRESHOLD)).toBe(true);
  });

  it("TP-11 LLM sin revisar con 0,699 es baja confianza", () => {
    expect(isLowConfidence(llmTicket(0.699), THRESHOLD)).toBe(true);
  });

  it("TP-11 LLM sin revisar con 0,70 exacto no es baja confianza", () => {
    expect(isLowConfidence(llmTicket(0.7), THRESHOLD)).toBe(false);
  });

  it("TP-11 LLM sin revisar con 0,95 no es baja confianza", () => {
    expect(isLowConfidence(llmTicket(0.95), THRESHOLD)).toBe(false);
  });

  it("TP-11 LLM con 0,69 ya revisado no es baja confianza", () => {
    expect(isLowConfidence(llmTicket(0.69, REVIEWED_AT), THRESHOLD)).toBe(
      false,
    );
  });

  it("TP-11 una asignación manual no es baja confianza", () => {
    expect(
      isLowConfidence(
        {
          classificationSource: "manual_assignment",
          modelConfidence: null,
          reviewedAt: null,
        },
        THRESHOLD,
      ),
    ).toBe(false);
  });

  it("TP-11 un ticket sin clasificar no es baja confianza", () => {
    expect(
      isLowConfidence(
        { classificationSource: null, modelConfidence: null, reviewedAt: null },
        THRESHOLD,
      ),
    ).toBe(false);
  });

  it("TP-11 LLM sin confianza no es baja confianza", () => {
    expect(isLowConfidence(llmTicket(null), THRESHOLD)).toBe(false);
  });

  it("TP-11 el umbral es un parámetro: con 0,80, 0,75 es baja confianza", () => {
    expect(isLowConfidence(llmTicket(0.75), 0.8)).toBe(true);
    expect(isLowConfidence(llmTicket(0.75), THRESHOLD)).toBe(false);
  });
});
