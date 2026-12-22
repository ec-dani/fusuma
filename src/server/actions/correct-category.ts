"use server";

/**
 * Corregir la categoría de un ticket (T3-11, ARCHITECTURE §5.4 y §5.5). Acción del administrador:
 * llama a `correct_ticket_category` con el cliente de usuario, nunca con la clave secreta.
 */
import type { ActionResult } from "@/domain/action-result";
import type { ResolvedCorrectionAction } from "@/domain/enums";

import { callCommand } from "./command";

export async function correctTicketCategory(input: {
  ticketId: string;
  category: string;
  resolvedAction?: ResolvedCorrectionAction;
}): Promise<ActionResult<boolean>> {
  return callCommand<boolean>(
    "correctTicketCategory",
    "correct_ticket_category",
    {
      p_ticket_id: input.ticketId,
      p_category: input.category,
      p_resolved_action: input.resolvedAction ?? null,
    },
  );
}
