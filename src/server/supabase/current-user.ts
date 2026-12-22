/**
 * Usuario de la petición para las pantallas (T6-01, DD-2): la sesión la valida `requireUser` y el
 * nombre se lee de `profiles` con el cliente de usuario, nunca con el de sistema. La segunda
 * lectura (`full_name`) es deliberada: no sustituye a la guarda. Cualquier fallo es `null`.
 */
import "server-only";

import type { UserRole } from "@/domain/enums";

import { requireUser } from "./session";
import { createUserClient } from "./user-client";

export type CurrentUser = {
  userId: string;
  fullName: string;
  role: UserRole;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    const guard = await requireUser();
    if (!guard.ok) return null;
    const client = await createUserClient();
    const { data, error } = await client
      .from("profiles")
      .select("full_name")
      .eq("id", guard.session.userId)
      .maybeSingle();
    if (error || !data) return null;
    const fullName: unknown = data.full_name;
    if (typeof fullName !== "string" || fullName === "") return null;
    return {
      userId: guard.session.userId,
      fullName,
      role: guard.session.role,
    };
  } catch {
    return null;
  }
}
