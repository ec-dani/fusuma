import type { ClassificationSource } from "./enums";

// Solo los campos que usa INV-10; cualquier forma de lectura que los tenga sirve.
export type LowConfidenceInput = {
  classificationSource: ClassificationSource | null;
  modelConfidence: number | null;
  reviewedAt: string | null;
};

// INV-10: misma fórmula que la consulta SQL de DATA_MODEL §4. El umbral llega de
// la configuración del servidor (LOW_CONFIDENCE_THRESHOLD).
export function isLowConfidence(
  ticket: LowConfidenceInput,
  threshold: number,
): boolean {
  return (
    ticket.classificationSource === "llm" &&
    ticket.modelConfidence !== null &&
    ticket.modelConfidence < threshold &&
    ticket.reviewedAt === null
  );
}
