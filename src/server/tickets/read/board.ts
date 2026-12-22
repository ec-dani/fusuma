/**
 * Tablero del responsable (RF-16, RF-17). No recibe el usuario: lo que se ve lo
 * decide RLS (AD-03). Solo entran los estados de trabajo, así que un ticket sin
 * clasificar (sin estado) nunca aparece (RN-06).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { BOARD_COLUMNS } from "../../../domain/board";
import { unwrap } from "./errors";
import { toCard, type TicketCardRow } from "./mappers";
import type { BoardColumn } from "./types";

const CARD_COLUMNS =
  "id, subject, from_name, received_at, category_code, status, reassigned_unseen";

export async function getBoard(client: SupabaseClient): Promise<BoardColumn[]> {
  const rows = unwrap(
    await client
      .from("tickets")
      .select(CARD_COLUMNS)
      .in("status", [...BOARD_COLUMNS])
      .order("received_at", { ascending: false })
      .order("id", { ascending: false }),
  ) as unknown as TicketCardRow[];

  return BOARD_COLUMNS.map((status) => ({
    status,
    tickets: rows.filter((row) => row.status === status).map(toCard),
  }));
}
