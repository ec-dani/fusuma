"use server";

/**
 * Alta manual de un ticket (T5-05, RF-05, RF-12, RF-23). Acción del administrador: sesión y rol →
 * Zod → `create_manual_ticket` con el cliente de usuario y después clasificación (ARCHITECTURE
 * §5.5). El esquema toma solo los cuatro campos del formulario: cualquier otro (`category`, los
 * `$ACTION_*` de Next) se ignora y nunca llega a la función (RF-12).
 */
import { z } from "zod";

import { fail, type ActionResult } from "@/domain/action-result";
import { getClassifier } from "@/server/classifier";
import { getConfig } from "@/server/config";
import { requireAdmin } from "@/server/supabase/session";
import { createSystemClient } from "@/server/supabase/system-client";
import {
  classifyTickets,
  type TicketToClassify,
} from "@/server/tickets/classify-tickets";

import { callCommand, logFailure } from "./command";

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
  // La función devuelve el id (uuid): cualquier otra cosa es un fallo interno y no se clasifica.
  if (typeof created.data !== "string" || created.data === "") {
    logFailure("createManualTicket", "internal_error");
    return fail("internal_error");
  }

  // El ticket ya existe: si la clasificación falla se informa, no se deshace (DD-5).
  const classification = await classifyCreated({
    id: created.data,
    subject: parsed.data.subject,
    body: parsed.data.body,
  });
  return { ok: true, data: { ticketId: created.data, classification } };
}

/**
 * Clasifica el ticket recién creado. La clave secreta entra aquí, después de `requireAdmin` y de
 * crear el ticket (SEC-07, DD-4), y solo para este ticket.
 */
async function classifyCreated(
  ticket: TicketToClassify,
): Promise<"classified" | "unclassified"> {
  try {
    const report = await classifyTickets(
      {
        db: createSystemClient(),
        classifier: getClassifier(),
        concurrency: getConfig().classifier.concurrency,
      },
      [ticket],
    );
    return report.classified === 1 ? "classified" : "unclassified";
  } catch {
    logFailure("createManualTicket", "classification_failed");
    return "unclassified";
  }
}
