"use server";

/**
 * Mover un ticket y marcarlo como visto (T3-10, ARCHITECTURE §5.3 y §5.5). Un fichero `"use server"`
 * solo exporta funciones asíncronas: el resultado común vive en `src/domain/action-result.ts`.
 * Orden fijo: sesión → Zod → cliente de usuario y función de Postgres (SEC-06).
 */
import { z } from "zod";

import { fail, type ActionResult } from "@/domain/action-result";
import { TICKET_STATUSES, type TicketStatus } from "@/domain/enums";
import { requireUser } from "@/server/supabase/session";

import { callCommand } from "./command";

const moveSchema = z.strictObject({
  ticketId: z.uuid(),
  status: z.enum(TICKET_STATUSES),
});

const seenSchema = z.strictObject({ ticketId: z.uuid() });

export async function markTicketSeen(input: {
  ticketId: string;
}): Promise<ActionResult<boolean>> {
  const guard = await requireUser();
  if (!guard.ok) return fail("forbidden");

  const parsed = seenSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_input");

  return callCommand<boolean>("markTicketSeen", "mark_ticket_seen", {
    p_ticket_id: parsed.data.ticketId,
  });
}

export async function moveTicket(input: {
  ticketId: string;
  status: TicketStatus;
}): Promise<ActionResult<boolean>> {
  const guard = await requireUser();
  if (!guard.ok) return fail("forbidden");

  const parsed = moveSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_input");

  return callCommand<boolean>("moveTicket", "move_ticket", {
    p_ticket_id: parsed.data.ticketId,
    p_status: parsed.data.status,
  });
}
