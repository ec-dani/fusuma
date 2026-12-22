"use server";

/**
 * Inicio y cierre de sesión (RF-27, RF-39, SEC-14, SEC-19). `signIn` devuelve siempre el mismo
 * mensaje ante cualquier fallo, sin revelar si el usuario existe, y lleva a cada rol a su pantalla
 * tras leer su rol de `profiles`. Un fichero `"use server"` solo exporta funciones asíncronas: el
 * texto y el destino viven en `src/domain/auth.ts`.
 */
import { redirect } from "next/navigation";
import { z } from "zod";

import { destinationForRole, LOGIN_ERROR_MESSAGE } from "@/domain/auth";
import { USER_ROLES, type UserRole } from "@/domain/enums";
import { createUserClient } from "@/server/supabase/user-client";

export type AuthState = { error: string } | null;

const GENERIC: AuthState = { error: LOGIN_ERROR_MESSAGE };

// Los límites evitan mandar a Supabase entradas absurdas; la contraseña no se valida más porque
// aquí no se crea ninguna, solo se comprueba.
const credentialsSchema = z.object({
  email: z.string().trim().min(1).max(254).email(),
  password: z.string().min(1).max(128),
});

function isUserRole(value: unknown): value is UserRole {
  return (USER_ROLES as readonly unknown[]).includes(value);
}

/** Devuelve la pantalla del rol, o `null` si no hay sesión válida (y la cierra). */
async function login(email: string, password: string): Promise<string | null> {
  const client = await createUserClient();
  let signedIn = false;
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) return null;
    signedIn = true;
    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();
    if (!profileError && profile && isUserRole(profile.role)) {
      return destinationForRole(profile.role);
    }
  } catch {
    // Cae al cierre de sesión de abajo si ya se había iniciado.
  }
  // Sesión abierta sin rol válido (perfil ausente, ilegible o con rol desconocido): no se deja viva.
  if (signedIn) {
    try {
      await client.auth.signOut();
    } catch {
      // El mensaje al usuario es el mismo; no hay más que hacer.
    }
  }
  return null;
}

export async function signIn(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return GENERIC;

  let destination: string | null = null;
  try {
    destination = await login(parsed.data.email, parsed.data.password);
  } catch {
    destination = null;
  }
  if (destination === null) return GENERIC;
  // `redirect` lanza: va fuera de cualquier try/catch.
  redirect(destination);
}

export async function signOut(): Promise<void> {
  try {
    const client = await createUserClient();
    // Alcance global (DA-7): revoca todos los tokens del usuario, no solo el de este navegador.
    await client.auth.signOut({ scope: "global" });
  } catch {
    // El cierre debe llegar a la redirección aunque Supabase no responda.
  }
  redirect("/login");
}
