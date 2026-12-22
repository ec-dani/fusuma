/**
 * Lee los filtros de la lista de administración desde `searchParams` (CA-8).
 * Cada parámetro se valida por separado con las reglas de las lecturas de T3-09:
 * el que no es válido se ignora y se devuelve en `ignored` para avisar, sin
 * afectar a los demás.
 */
import { ReadError } from "../../server/tickets/read/errors";
import { parseFilters } from "../../server/tickets/read/filters";
import type { TicketFilters } from "../../server/tickets/read/types";

export type SearchParams = Record<string, string | string[] | undefined>;

export type ParsedAdminFilters = {
  filters: TicketFilters;
  /** Nombres de los parámetros de la URL que se han ignorado por no ser válidos. */
  ignored: string[];
};

/** Parámetro de la URL → clave de `TicketFilters`. */
const PARAMS = {
  status: "status",
  category: "categoryCode",
  assignee: "assigneeId",
  unclassified: "unclassified",
  lowConfidence: "lowConfidence",
} as const;

const CHECKBOXES = new Set(["unclassified", "lowConfidence"]);

export function parseAdminFilters(params: SearchParams): ParsedAdminFilters {
  const filters: Record<string, unknown> = {};
  const ignored: string[] = [];

  for (const [param, key] of Object.entries(PARAMS)) {
    const raw = params[param];
    // Sin parámetro o con «Todos» (valor vacío): no es un filtro.
    if (raw === undefined || raw === "") continue;
    if (Array.isArray(raw)) {
      ignored.push(param);
      continue;
    }
    let value: unknown = raw;
    if (CHECKBOXES.has(param)) {
      if (raw !== "on") {
        ignored.push(param);
        continue;
      }
      value = true;
    }
    try {
      Object.assign(filters, parseFilters({ [key]: value }));
    } catch (error) {
      if (!(error instanceof ReadError)) throw error;
      ignored.push(param);
    }
  }
  return { filters: filters as TicketFilters, ignored };
}
