import type { CategoryCode } from "../../../domain/categories";
import type { ClassificationResult } from "../contract";

/** Resultado de clasificar un caso: lo único que necesitan las métricas y los criterios. */
export type EvalOutcome = {
  id: string;
  expected: CategoryCode;
  /** Tipo del caso sintético (`clear`, `injection`…); `null` en el pool. */
  kind: string | null;
  result: ClassificationResult;
};
