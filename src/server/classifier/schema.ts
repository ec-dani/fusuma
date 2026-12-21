/**
 * Esquema de salida del modelo (AI_SPECIFICATION §4).
 *
 * Sin AI SDK, sin Next y sin efectos: T4-05 lo pasa a `Output.object`.
 * El orden de los campos importa: el motivo va primero para que el modelo
 * argumente antes de decidir.
 */
import { z } from "zod";
import { CATEGORY_CODES, type CategoryCode } from "../../domain/categories";

/** A 3 decimales (AI_SPECIFICATION §4). Se aplica tras comprobar el rango. */
const roundConfidence = (value: number): number =>
  Math.round(value * 1000) / 1000;

export const classifierOutputSchema = z.strictObject({
  motivo: z.string().trim().min(10).max(300),
  categoria: z.enum(CATEGORY_CODES),
  confianza: z.number().min(0).max(1).overwrite(roundConfidence),
});

/** Respuesta válida, ya normalizada y con los nombres del contrato C-06. */
export type ParsedClassifierOutput =
  | {
      ok: true;
      value: { reason: string; category: CategoryCode; confidence: number };
    }
  | { ok: false };

/**
 * Valida y normaliza una respuesta del modelo. Un fallo no lleva detalle: ni
 * el error de Zod ni el valor recibido (RN-09, SEC-13). Nunca lanza.
 */
export function parseClassifierOutput(raw: unknown): ParsedClassifierOutput {
  try {
    const parsed = classifierOutputSchema.safeParse(raw);
    if (!parsed.success) return { ok: false };
    const { motivo, categoria, confianza } = parsed.data;
    return {
      ok: true,
      value: { reason: motivo, category: categoria, confidence: confianza },
    };
  } catch {
    // Un getter o un proxy hostil puede lanzar con texto de la respuesta: no sale.
    return { ok: false };
  }
}
