/**
 * Llamada común de las acciones de usuario a una función de Postgres (ARCHITECTURE §5.5): usa el
 * cliente de usuario, traduce el error al catálogo, lo registra sin contenido (SEC-13, DD-7) y
 * revalida solo si hubo éxito. No lleva `"use server"`: no es una acción, la usan las acciones.
 */
import "server-only";

import { revalidatePath } from "next/cache";

import {
  fail,
  fromRpcError,
  succeed,
  type ActionResult,
} from "@/domain/action-result";
import { createUserClient } from "@/server/supabase/user-client";

/** Solo la acción y el código: nunca ids, mensajes de la base ni contenido de correos. */
export function logFailure(action: string, code: string): void {
  console.error(`[actions] ${action} falló: ${code}`);
}

export async function callCommand<T>(
  action: string,
  fn: string,
  args: Record<string, unknown>,
): Promise<ActionResult<T>> {
  try {
    const client = await createUserClient();
    const { data, error } = await client.rpc(fn, args);
    if (error) {
      const failure = fromRpcError(error);
      logFailure(action, failure.error);
      return failure;
    }
    revalidatePath("/", "layout");
    return succeed(data as T);
  } catch {
    logFailure(action, "internal_error");
    return fail("internal_error");
  }
}
