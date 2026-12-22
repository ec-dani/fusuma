// Ayudas de las pruebas de las funciones de sistema (T3-07): llamada con la clave secreta y lectura de filas.
import { secretClient } from "../harness/clients";

export type ApplyArgs = {
  p_ticket_id: string;
  p_category: string;
  p_confidence: number;
  p_reason: string;
  p_model_id: string;
  p_prompt_version: string;
  p_attempts: number;
};

export const VALID_REASON = "El cliente pregunta por una factura duplicada.";

export function applyArgs(
  ticketId: string,
  overrides: Partial<ApplyArgs> = {},
): ApplyArgs {
  return {
    p_ticket_id: ticketId,
    p_category: "facturacion",
    p_confidence: 0.8234,
    p_reason: VALID_REASON,
    p_model_id: "test/model",
    p_prompt_version: "v1",
    p_attempts: 1,
    ...overrides,
  };
}

export function applyClassification(args: ApplyArgs) {
  return secretClient().rpc("apply_ticket_classification", args);
}

export async function readTicket(id: string) {
  const { data, error } = await secretClient()
    .from("tickets")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw new Error(`No se pudo leer el ticket: ${error.message}`);
  return data as Record<string, unknown>;
}

export async function readEvents(ticketId: string, type?: string) {
  let request = secretClient()
    .from("ticket_events")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("id");
  if (type) request = request.eq("type", type);
  const { data, error } = await request;
  if (error) throw new Error(`No se pudo leer el historial: ${error.message}`);
  return data as Array<Record<string, unknown>>;
}

export async function categoryOwner(code: string): Promise<string> {
  const { data, error } = await secretClient()
    .from("categories")
    .select("owner_id")
    .eq("code", code)
    .single();
  if (error) throw new Error(`No se pudo leer la categoría: ${error.message}`);
  return data.owner_id as string;
}

export function recordFailure(
  ticketId: string,
  code: string,
  attempts: number,
) {
  return secretClient().rpc("record_classification_failure", {
    p_ticket_id: ticketId,
    p_error_code: code,
    p_attempts: attempts,
  });
}
