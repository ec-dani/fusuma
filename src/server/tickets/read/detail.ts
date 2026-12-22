/**
 * Detalle del ticket con su historial (RF-19, RF-40). Devuelve `null` tanto si el
 * ticket no existe como si RLS no deja verlo, sin distinguirlos (SECURITY_SPEC
 * §3.4). La visibilidad la decide RLS (AD-03): la función no recibe el usuario.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { ReadError, unwrap } from "./errors";
import { parseThreshold } from "./filters";
import {
  toDetail,
  toEventView,
  type TicketDetailRow,
  type TicketEventRow,
} from "./mappers";
import { loadNames } from "./names";
import type { TicketDetailView } from "./types";

const DETAIL_COLUMNS =
  "id, source, from_name, from_email, subject, body, received_at, classification_status, classification_source, category_code, status, assignee_id, model_category_code, model_confidence, model_reason, model_id, prompt_version, classified_at, reviewed_by, reviewed_at, reassigned_unseen";

const EVENT_COLUMNS =
  "id, type, actor_id, from_status, to_status, from_category_code, to_category_code, from_assignee_id, to_assignee_id, details, created_at";

export async function getTicketDetail(
  client: SupabaseClient,
  id: string,
  threshold: number,
): Promise<TicketDetailView | null> {
  const ticketId = z.uuid().safeParse(id);
  if (!ticketId.success) throw new ReadError("invalid_input");
  const limit = parseThreshold(threshold);

  const [ticket, events, names] = await Promise.all([
    client
      .from("tickets")
      .select(DETAIL_COLUMNS)
      .eq("id", ticketId.data)
      .maybeSingle(),
    client
      .from("ticket_events")
      .select(EVENT_COLUMNS)
      .eq("ticket_id", ticketId.data)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true }),
    loadNames(client),
  ]);
  if (ticket.error) throw new ReadError("read_failed");
  if (ticket.data === null) {
    // Un ticket ajeno y uno inexistente dan el mismo resultado; los eventos ya
    // vendrían vacíos por RLS, pero se comprueba el error de esa lectura igual.
    unwrap(events);
    return null;
  }
  const rows = unwrap(events) as unknown as TicketEventRow[];
  return {
    ticket: toDetail(ticket.data as unknown as TicketDetailRow, names, limit),
    events: rows.map((row) => toEventView(row, names)),
  };
}
