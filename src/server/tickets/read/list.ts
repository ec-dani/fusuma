/**
 * Lista de administración (RF-20, RF-21). Los filtros se combinan con AND en la
 * propia consulta y la visibilidad la decide RLS (AD-03): la función no recibe
 * el usuario. Un filtro o un umbral inválidos lanzan `invalid_input` antes de
 * tocar el cliente.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { parseFilters, parseThreshold } from "./filters";
import { unwrap } from "./errors";
import { toListItem, type TicketListRow } from "./mappers";
import { loadNames } from "./names";
import type { TicketFilters, TicketListItem } from "./types";

const LIST_COLUMNS =
  "id, subject, from_name, from_email, received_at, category_code, status, assignee_id, classification_status, classification_source, model_confidence, reviewed_at, reassigned_unseen";

export async function listTickets(
  client: SupabaseClient,
  filters: TicketFilters,
  threshold: number,
): Promise<TicketListItem[]> {
  const parsed = parseFilters(filters);
  const limit = parseThreshold(threshold);

  let query = client.from("tickets").select(LIST_COLUMNS);
  if (parsed.status) query = query.eq("status", parsed.status);
  if (parsed.categoryCode)
    query = query.eq("category_code", parsed.categoryCode);
  if (parsed.assigneeId) query = query.eq("assignee_id", parsed.assigneeId);
  if (parsed.unclassified) {
    query = query.in("classification_status", ["pending", "failed"]);
  }
  if (parsed.lowConfidence) {
    // INV-10: misma fórmula que `isLowConfidence` del dominio.
    query = query
      .eq("classification_source", "llm")
      .lt("model_confidence", limit)
      .is("reviewed_at", null);
  }

  const [tickets, names] = await Promise.all([
    query
      .order("received_at", { ascending: false })
      .order("id", { ascending: false }),
    loadNames(client),
  ]);
  const rows = unwrap(tickets) as unknown as TicketListRow[];
  return rows.map((row) => toListItem(row, names, limit));
}
