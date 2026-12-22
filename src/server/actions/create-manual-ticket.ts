"use server";

/**
 * Alta manual de un ticket (T5-05, RF-05, RF-12, RF-23). Acción del administrador: sesión y rol →
 * Zod → `create_manual_ticket` con el cliente de usuario y después clasificación (ARCHITECTURE
 * §5.5). El esquema toma solo los cuatro campos del formulario: cualquier otro (`category`, los
 * `$ACTION_*` de Next) se ignora y nunca llega a la función (RF-12).
 */
import { z } from "zod";

import { fail, type ActionResult } from "@/domain/action-result";
import { requireAdmin } from "@/server/supabase/session";

import { callCommand } from "./command";

export type ManualTicketState = ActionResult<{
  ticketId: string;
  classification: "classified" | "unclassified";
}> | null;

const REQUIRED = "Obligatorio";
const text = (max: number) =>
  z
    .string(REQUIRED)
    .trim()
    .min(1, REQUIRED)
    .max(max, `Máximo ${max} caracteres`);

// Mismo formato y límites que los CHECK de `tickets` (DATA_MODEL §3.3).
const manualTicketSchema = z.object({
  fromName: text(120),
  fromEmail: text(254).regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Email no válido"),
  subject: text(200),
  body: text(10000),
});

export async function createManualTicket(
  _previous: ManualTicketState,
  formData: FormData,
): Promise<NonNullable<ManualTicketState>> {
  const guard = await requireAdmin();
  if (!guard.ok) return fail("forbidden");

  const parsed = manualTicketSchema.safeParse({
    fromName: formData.get("fromName"),
    fromEmail: formData.get("fromEmail"),
    subject: formData.get("subject"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return fail("invalid_input", z.flattenError(parsed.error).fieldErrors);
  }

  const created = await callCommand<string>(
    "createManualTicket",
    "create_manual_ticket",
    {
      p_from_name: parsed.data.fromName,
      p_from_email: parsed.data.fromEmail,
      p_subject: parsed.data.subject,
      p_body: parsed.data.body,
    },
  );
  if (!created.ok) return created;
  return {
    ok: true,
    data: { ticketId: created.data, classification: "unclassified" },
  };
}
