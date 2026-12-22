/**
 * Guardas que usa cada Server Action y cada página protegida (SEC-06, SEC-07): primero la
 * sesión, y solo después Zod y el resto. Crean el cliente de usuario con las cookies de la
 * petición y delegan en el núcleo. No crean el cliente de sistema: quien lo necesita lo crea
 * después de `requireAdmin`.
 */
import "server-only";

import { authorizeAdmin, authorizeUser, type GuardResult } from "./guards";
import { createUserClient } from "./user-client";

const FORBIDDEN: GuardResult = { ok: false, code: "forbidden" };

export async function requireUser(): Promise<GuardResult> {
  try {
    return await authorizeUser(await createUserClient());
  } catch {
    return FORBIDDEN;
  }
}

export async function requireAdmin(): Promise<GuardResult> {
  try {
    return await authorizeAdmin(await createUserClient());
  } catch {
    return FORBIDDEN;
  }
}
