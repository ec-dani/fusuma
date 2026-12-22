"use server";

/**
 * Mover un ticket y marcarlo como visto (T3-10, ARCHITECTURE §5.3 y §5.5). Un fichero `"use server"`
 * solo exporta funciones asíncronas: el resultado común vive en `src/domain/action-result.ts`.
 */
import type { ActionResult } from "@/domain/action-result";
import type { TicketStatus } from "@/domain/enums";

import { callCommand } from "./command";

export async function moveTicket(input: {
  ticketId: string;
  status: TicketStatus;
}): Promise<ActionResult<boolean>> {
  return callCommand<boolean>("moveTicket", "move_ticket", {
    p_ticket_id: input.ticketId,
    p_status: input.status,
  });
}
