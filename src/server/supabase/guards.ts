/**
 * Núcleo de las guardas de sesión (SEC-06, SEC-07). Recibe el cliente, así que no importa
 * Next y se prueba sin cookies. La identidad sale de `getClaims()`, que verifica la firma del
 * token; el rol, de `profiles`, nunca de `user_metadata` ni de `app_metadata`. Cierra en
 * fallo: ante cualquier error o excepción devuelve `forbidden`, el mismo código que ve
 * quien no tiene permiso (DD-5).
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import type { UserRole } from "@/domain/enums";

export type GuardClient = Pick<SupabaseClient, "auth" | "from">;

export type GuardSession = { userId: string; role: UserRole };

export type GuardResult =
  { ok: true; session: GuardSession } | { ok: false; code: "forbidden" };

/** Mismo resultado para quien no tiene sesión y para quien no tiene permiso (DD-5). */
export const FORBIDDEN: GuardResult = Object.freeze({
  ok: false,
  code: "forbidden",
});

function isGuardRole(value: unknown): value is UserRole {
  return value === "admin" || value === "owner";
}

export async function authorizeUser(client: GuardClient): Promise<GuardResult> {
  try {
    const { data, error } = await client.auth.getClaims();
    const claims = data?.claims;
    // `role` del JWT es el rol de Postgres (`authenticated`); un token `anon` con firma válida
    // no es un usuario.
    if (
      error ||
      !claims ||
      typeof claims.sub !== "string" ||
      claims.sub === "" ||
      claims.role !== "authenticated"
    ) {
      return FORBIDDEN;
    }
    // La política de lectura deja ver todos los perfiles: se filtra por el id de la sesión.
    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("role")
      .eq("id", claims.sub)
      .maybeSingle();
    if (profileError || !profile || !isGuardRole(profile.role)) {
      return FORBIDDEN;
    }
    return { ok: true, session: { userId: claims.sub, role: profile.role } };
  } catch {
    return FORBIDDEN;
  }
}

export async function authorizeAdmin(
  client: GuardClient,
): Promise<GuardResult> {
  const result = await authorizeUser(client);
  return result.ok && result.session.role === "admin" ? result : FORBIDDEN;
}
