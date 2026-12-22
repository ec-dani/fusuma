/**
 * Carga de `/admin` (CA-5, CA-9, CA-10, CA-18): comprueba el rol, lee con el cliente de
 * usuario y devuelve lo que pinta `AdminView`. Las dependencias llegan inyectadas para
 * probarla sin Next ni base de datos; `page.tsx` las cablea. Una `ReadError` no se
 * captura: llega al límite de error de T6-01 (SEC-14).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserRole } from "../../domain/enums";
import type {
  FilterOptions,
  SummaryTable,
  TicketFilters,
  TicketListItem,
} from "../../server/tickets/read/types";
import { parseAdminFilters, type SearchParams } from "./parse-filters";

export type AdminDeps = {
  getCurrentUser: () => Promise<{ role: UserRole } | null>;
  createClient: () => Promise<SupabaseClient>;
  threshold: () => number;
  reads: {
    listTickets: (
      client: SupabaseClient,
      filters: TicketFilters,
      threshold: number,
    ) => Promise<TicketListItem[]>;
    getFilterOptions: (client: SupabaseClient) => Promise<FilterOptions>;
    getSummary: (client: SupabaseClient) => Promise<SummaryTable>;
  };
  /** `redirect` de Next: lanza, no devuelve. */
  redirect: (path: string) => never;
};

export type AdminData = {
  filters: TicketFilters;
  ignored: string[];
  /** «Sin clasificar» junto a otro filtro: la lista sale vacía por diseño (DA-4 de T3-09). */
  unclassifiedConflict: boolean;
  items: TicketListItem[];
  options: FilterOptions;
  summary: SummaryTable;
};

export async function loadAdmin(
  params: SearchParams,
  deps: AdminDeps,
): Promise<AdminData> {
  const user = await deps.getCurrentUser();
  if (user === null) return deps.redirect("/login");
  if (user.role !== "admin") return deps.redirect("/board");

  const { filters, ignored } = parseAdminFilters(params);
  const client = await deps.createClient();
  const [items, options, summary] = await Promise.all([
    deps.reads.listTickets(client, filters, deps.threshold()),
    deps.reads.getFilterOptions(client),
    deps.reads.getSummary(client),
  ]);
  const unclassifiedConflict =
    filters.unclassified === true &&
    (filters.status !== undefined ||
      filters.categoryCode !== undefined ||
      filters.assigneeId !== undefined ||
      filters.lowConfidence === true);
  return { filters, ignored, unclassifiedConflict, items, options, summary };
}
