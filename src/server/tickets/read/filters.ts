/**
 * Validación en el borde de los filtros y del umbral. Un valor inválido lanza
 * `invalid_input` sin consultar la base de datos y sin copiar el valor recibido.
 */
import { z } from "zod";
import { CATEGORY_CODES } from "../../../domain/categories";
import { TICKET_STATUSES } from "../../../domain/enums";
import { ReadError } from "./errors";
import type { TicketFilters } from "./types";

const filtersSchema = z
  .object({
    status: z.enum(TICKET_STATUSES).optional(),
    categoryCode: z.enum(CATEGORY_CODES).optional(),
    assigneeId: z.uuid().optional(),
    unclassified: z.boolean().optional(),
    lowConfidence: z.boolean().optional(),
  })
  .strict();

// Mismo rango que LOW_CONFIDENCE_THRESHOLD en C-03: mayor que 0 y menor que 1.
const thresholdSchema = z.number().gt(0).lt(1);

export function parseFilters(input: unknown): TicketFilters {
  const result = filtersSchema.safeParse(input);
  if (!result.success) throw new ReadError("invalid_input");
  return result.data;
}

export function parseThreshold(input: unknown): number {
  const result = thresholdSchema.safeParse(input);
  if (!result.success) throw new ReadError("invalid_input");
  return result.data;
}
