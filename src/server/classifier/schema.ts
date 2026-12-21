/**
 * Esquema de salida del modelo (AI_SPECIFICATION §4).
 *
 * Sin AI SDK, sin Next y sin efectos: T4-05 lo pasa a `Output.object`.
 * El orden de los campos importa: el motivo va primero para que el modelo
 * argumente antes de decidir.
 */
import { z } from "zod";
import { CATEGORY_CODES } from "../../domain/categories";

/** A 3 decimales (AI_SPECIFICATION §4). Se aplica tras comprobar el rango. */
const roundConfidence = (value: number): number => Math.round(value * 1000) / 1000;

export const classifierOutputSchema = z.strictObject({
  motivo: z.string().trim().min(10).max(300),
  categoria: z.enum(CATEGORY_CODES),
  confianza: z.number().min(0).max(1).overwrite(roundConfidence),
});
