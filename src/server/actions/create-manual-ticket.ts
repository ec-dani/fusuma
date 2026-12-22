"use server";

/**
 * Alta manual de un ticket (T5-05, RF-05, RF-12, RF-23). Acción del administrador: crea el ticket
 * con el cliente de usuario y después lo clasifica (ARCHITECTURE §5.5).
 */
import type { ActionResult } from "@/domain/action-result";

import { callCommand } from "./command";

export type ManualTicketState = ActionResult<{
  ticketId: string;
  classification: "classified" | "unclassified";
}> | null;

export async function createManualTicket(
  _previous: ManualTicketState,
  formData: FormData,
): Promise<NonNullable<ManualTicketState>> {
  const created = await callCommand<string>(
    "createManualTicket",
    "create_manual_ticket",
    {
      p_from_name: formData.get("fromName"),
      p_from_email: formData.get("fromEmail"),
      p_subject: formData.get("subject"),
      p_body: formData.get("body"),
    },
  );
  if (!created.ok) return created;
  return {
    ok: true,
    data: { ticketId: created.data, classification: "unclassified" },
  };
}
