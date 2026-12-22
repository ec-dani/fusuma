"use server";

/**
 * Corregir la categoría de un ticket (T3-11, ARCHITECTURE §5.4 y §5.5). Acción del administrador:
 * sesión y rol → Zod → `correct_ticket_category` con el cliente de usuario, nunca con la clave
 * secreta (SEC-06).
 */
import { z } from "zod";

import { fail, type ActionResult } from "@/domain/action-result";
import { CATEGORY_CODES } from "@/domain/categories";
import {
  RESOLVED_CORRECTION_ACTIONS,
  type ResolvedCorrectionAction,
} from "@/domain/enums";
import { requireAdmin } from "@/server/supabase/session";

import { callCommand } from "./command";

const correctSchema = z.strictObject({
  ticketId: z.uuid(),
  category: z.enum(CATEGORY_CODES),
  resolvedAction: z.enum(RESOLVED_CORRECTION_ACTIONS).optional(),
});

export async function correctTicketCategory(input: {
  ticketId: string;
  category: string;
  resolvedAction?: ResolvedCorrectionAction;
}): Promise<ActionResult<boolean>> {
  const guard = await requireAdmin();
  if (!guard.ok) return fail("forbidden");

  const parsed = correctSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_input");

  return callCommand<boolean>(
    "correctTicketCategory",
    "correct_ticket_category",
    {
      p_ticket_id: parsed.data.ticketId,
      p_category: parsed.data.category,
      p_resolved_action: parsed.data.resolvedAction ?? null,
    },
  );
}
